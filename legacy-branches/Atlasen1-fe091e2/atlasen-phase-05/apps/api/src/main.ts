import 'reflect-metadata';
import helmet from 'helmet';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded, type Request } from 'express';
import { AppModule } from './app.module';
import { isSameRequestOrigin, parseTrustedProxyHops } from './modules/auth/proxy-policy';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true, bodyParser: false });
  const trustedProxyHops = parseTrustedProxyHops(process.env['TRUST_PROXY_HOPS']);
  app.getHttpAdapter().getInstance().set('trust proxy', trustedProxyHops);
  const allowedOrigins = (process.env['CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:3000,http://localhost:3001')
    .split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(helmet({
    // The API does not render HTML; CSP belongs to the separately hosted Next.js apps.
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    hsts: process.env['NODE_ENV'] === 'production' ? { maxAge: 63_072_000, includeSubDomains: true } : false,
    referrerPolicy: { policy: 'no-referrer' },
    frameguard: { action: 'deny' },
    noSniff: true,
  }));
  app.use(json({
    limit: '256kb',
    strict: true,
    verify: (request, _response, buffer) => {
      (request as Request & { rawBody?: Buffer }).rawBody = Buffer.from(buffer);
    },
  }));
  app.use(urlencoded({ extended: false, limit: '32kb', parameterLimit: 100 }));
  app.setGlobalPrefix('api/v1');
  // Same-origin browser requests do not need CORS headers. Hide only a request
  // Origin that matches the effective host/protocol from the CORS middleware,
  // then restore it before route guards run. Cross-origin requests still use
  // the explicit allowlist below; the mutation guard independently revalidates
  // the restored Origin.
  const sameOriginRequests = new WeakMap<Request, string>();
  const firstForwardedValue = (value: string | string[] | undefined): string => {
    const raw = Array.isArray(value) ? value[0] : value;
    return typeof raw === 'string' ? (raw.split(',').at(0)?.trim() ?? '') : '';
  };
  app.use((request: Request, _response, next) => {
    const origin = request.headers.origin;
    const host = firstForwardedValue(request.headers['x-forwarded-host']) || request.get('host') || '';
    const protocol = firstForwardedValue(request.headers['x-forwarded-proto']) || request.protocol || '';
    if (isSameRequestOrigin(origin, host, protocol)) {
      sameOriginRequests.set(request, origin as string);
      delete request.headers.origin;
    }
    next();
  });
  app.enableCors({
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin is not allowed by CORS'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key', 'X-Request-Id'],
    maxAge: 600,
  });
  app.use((request: Request, _response, next) => {
    const originalOrigin = sameOriginRequests.get(request);
    if (originalOrigin) {
      request.headers.origin = originalOrigin;
      sameOriginRequests.delete(request);
    }
    next();
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
    forbidUnknownValues: true,
    transformOptions: { enableImplicitConversion: false },
  }));
  app.enableShutdownHooks();

  if (process.env['NODE_ENV'] !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('ATLASEN Commerce API')
      .setDescription('Development API reference. Administrative operations are not exposed until authentication and authorization are complete.')
      .setVersion('1.0.0')
      .build();
    SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));
  }

  const port = Number(process.env['PORT'] ?? 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('PORT must be a valid TCP port');
  await app.listen(port, '0.0.0.0');
}

function safeStartupError(error: unknown): string {
  const raw = error instanceof Error
    ? `${error.name}: ${error.message}${String.fromCharCode(10)}${error.stack ?? ''}`
    : String(error);
  const redactedLines = raw.split(String.fromCharCode(10)).map((line) => {
    const lower = line.toLowerCase();
    const postgresAt = Math.max(lower.indexOf('postgres://'), lower.indexOf('postgresql://'));
    if (postgresAt >= 0) return `${line.slice(0, postgresAt)}[database connection redacted]`;
    if (lower.includes('bearer ')) return '[authorization header redacted]';
    if (lower.includes('sk-') || lower.includes('phc_')) return '[credential-like content redacted]';
    return line;
  });
  return redactedLines.join(String.fromCharCode(10)).slice(0, 12_000);
}

bootstrap().catch((error: unknown) => {
  const startupContext = {
    service: 'atlasen-api',
    nodeEnv: process.env['NODE_ENV'] ?? 'unset',
    portConfigured: Boolean(process.env['PORT']),
    databaseUrlConfigured: Boolean(process.env['DATABASE_URL']),
    sessionSecretConfigured: Boolean(process.env['SESSION_SECRET']),
    corsOriginsConfigured: Boolean(process.env['CORS_ALLOWED_ORIGINS']),
  };
  process.stderr.write(`ATLASEN_API_BOOT_FAILURE ${JSON.stringify(startupContext)}\\n`);
  process.stderr.write(`${safeStartupError(error)}\\n`);
  process.exitCode = 1;
});
