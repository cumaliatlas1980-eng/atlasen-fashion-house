import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { resolve } from 'node:path';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { CartModule } from './modules/cart/cart.module';
import { CustomerModule } from './modules/customers/customer.module';
import { WishlistModule } from './modules/wishlist/wishlist.module';
import { ReturnModule } from './modules/returns/return.module';
import { DatabaseModule } from './modules/database/database.module';
import { HealthModule } from './modules/health/health.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { PaymentModule } from './modules/payments/payment.module';
import { ConsentModule } from './modules/consent/consent.module';
import { SupportModule } from './modules/support/support.module';
import { ReviewModule } from './modules/reviews/review.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { AdminAuthModule } from './modules/admin-auth/admin-auth.module';

const localEnvFiles = [
  resolve(process.cwd(), 'SETUP-KIT/private-config/.env'),
  resolve(process.cwd(), '../../SETUP-KIT/private-config/.env'),
  resolve(process.cwd(), '.env'),
  resolve(process.cwd(), '../../.env'),
];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: localEnvFiles, override: false }),
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }]),
    DatabaseModule,
    AuthModule,
    CartModule,
    CustomerModule,
    WishlistModule,
    ReturnModule,
    HealthModule,
    CatalogModule,
    InventoryModule,
    PaymentModule,
    ConsentModule,
    SupportModule,
    ReviewModule,
    CheckoutModule,
    AdminAuthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
