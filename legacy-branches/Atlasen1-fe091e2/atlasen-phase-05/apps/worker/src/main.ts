import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { Pool } from 'pg';
import { OutboxWorker } from './outbox-worker';

function integerFromEnv(name: string, fallback: number, max: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be an integer`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1 || value > max) throw new Error(`${name} is outside the permitted range`);
  return value;
}

dotenv.config({ path: resolve(process.cwd(), '.env'), override: false });
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

async function main(): Promise<void> {
  const connectionString = process.env['WORKER_DATABASE_URL'] ?? process.env['DATABASE_URL'];
  if (!connectionString) throw new Error('WORKER_DATABASE_URL or DATABASE_URL must be configured');

  const pool = new Pool({
    connectionString,
    max: integerFromEnv('WORKER_DB_POOL_SIZE', 5, 50),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    application_name: 'atlasen-outbox-worker',
  });

  const worker = new OutboxWorker(pool, {
    pollIntervalMs: integerFromEnv('WORKER_POLL_INTERVAL_MS', 1_000, 60_000),
    concurrency: integerFromEnv('WORKER_CONCURRENCY', 5, 100),
    leaseTimeoutMs: integerFromEnv('WORKER_LEASE_TIMEOUT_MS', 300_000, 3_600_000),
  });

  // No external side-effect handlers are registered in this phase. The worker runtime
  // therefore refuses to consume the queue until an approved handler is added.
  let shutdownRequested = false;
  const requestShutdown = (signal: string) => {
    if (shutdownRequested) return;
    shutdownRequested = true;
    process.stdout.write(`Worker stopping after in-flight batch (${signal})\n`);
    worker.requestStop();
  };
  process.once('SIGINT', () => requestShutdown('SIGINT'));
  process.once('SIGTERM', () => requestShutdown('SIGTERM'));

  process.stdout.write('ATLASEN outbox worker configured; starting only after topic handlers are registered.\n');
  try {
    await worker.run();
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unknown worker startup error';
  process.stderr.write(`ATLASEN worker failed: ${message}\n`);
  process.exitCode = 1;
});
