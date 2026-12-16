import { createHash } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import { allocateAcrossWarehouses } from '@atlasen/domain';

type LockedBalance = {
  id: string;
  onHand: number;
  reserved: number;
  quarantined: number;
};

type ReservationInput = {
  variantId: string;
  warehouseId: string;
  quantity: number;
  idempotencyKey: string;
  referenceType: string;
  referenceId: string;
};

type ReservationResult = {
  balanceId: string;
  available: number;
  reserved: number;
  alreadyProcessed: boolean;
};

type Operation = 'reserve' | 'release';

type MultiWarehouseReservationInput = {
  variantId: string;
  countryCode: string;
  quantity: number;
  idempotencyPrefix: string;
  referenceType: string;
  referenceId: string;
};

type LockedWarehouseBalance = {
  id: string;
  warehouseId: string;
  warehouseCode: string;
  countryCode: string;
  onHand: number;
  reserved: number;
  quarantined: number;
};

@Injectable()
export class InventoryService {
  private static readonly MAX_TRANSACTION_ATTEMPTS = 3;

  constructor(private readonly database: AtlasenDatabase) {}

  private validateInput(input: ReservationInput): void {
    if (!Number.isSafeInteger(input.quantity) || input.quantity <= 0 || input.quantity > 100) {
      throw new BadRequestException('Quantity must be an integer between 1 and 100');
    }
    if (!/^[A-Za-z0-9._:-]{12,120}$/.test(input.idempotencyKey)) {
      throw new BadRequestException('A valid Idempotency-Key is required');
    }
    if (!/^[A-Za-z0-9._:-]{1,60}$/.test(input.referenceType)) {
      throw new BadRequestException('Invalid inventory reference type');
    }
    if (!/^[A-Za-z0-9._:-]{1,120}$/.test(input.referenceId)) {
      throw new BadRequestException('Invalid inventory reference identifier');
    }
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(input.variantId) || !uuidPattern.test(input.warehouseId)) {
      throw new BadRequestException('Variant and warehouse identifiers must be UUIDs');
    }
  }

  private fingerprint(input: ReservationInput, operation: Operation): string {
    // JSON serialization avoids ambiguous delimiter-based canonicalization.
    const canonical = JSON.stringify({
      operation,
      variantId: input.variantId,
      warehouseId: input.warehouseId,
      quantity: input.quantity,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
    });
    return createHash('sha256').update(canonical).digest('hex');
  }

  private isPrismaCode(error: unknown, code: 'P2002' | 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async resolvePreviouslyProcessed(
    input: ReservationInput,
    fingerprint: string,
  ): Promise<ReservationResult | null> {
    const prior = await this.database.inventoryMovement.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
    });
    if (!prior) return null;
    if (prior.requestFingerprint !== fingerprint) {
      throw new ConflictException('Idempotency key was already used for a different inventory request');
    }

    const balance = await this.database.inventoryBalance.findUnique({
      where: {
        variantId_warehouseId: {
          variantId: input.variantId,
          warehouseId: input.warehouseId,
        },
      },
    });
    if (!balance) throw new ConflictException('Inventory movement exists but its balance is missing');

    return {
      balanceId: balance.id,
      available: balance.onHand - balance.reserved - balance.quarantined,
      reserved: balance.reserved,
      alreadyProcessed: true,
    };
  }

  private async runSerializable<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= InventoryService.MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, {
          isolationLevel: 'Serializable',
          maxWait: 5_000,
          timeout: 10_000,
        });
      } catch (error) {
        const serializationFailure = this.isPrismaCode(error, 'P2034');
        if (serializationFailure && attempt < InventoryService.MAX_TRANSACTION_ATTEMPTS) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Inventory transaction could not be serialized; retry with the same idempotency key');
  }

  /**
   * Transactional reservation primitive for checkout orchestration.
   * It is not exposed as an anonymous HTTP endpoint. The caller must verify
   * cart/order ownership and create or bind the order before invoking it.
   */
  async reserve(input: ReservationInput): Promise<ReservationResult> {
    this.validateInput(input);
    const requestFingerprint = this.fingerprint(input, 'reserve');

    try {
      return await this.runSerializable(async (tx) => {
        const prior = await tx.inventoryMovement.findUnique({
          where: { idempotencyKey: input.idempotencyKey },
        });
        if (prior) {
          if (prior.requestFingerprint !== requestFingerprint) {
            throw new ConflictException('Idempotency key was already used for a different reservation request');
          }
          const current = await tx.inventoryBalance.findUnique({
            where: {
              variantId_warehouseId: {
                variantId: input.variantId,
                warehouseId: input.warehouseId,
              },
            },
          });
          if (!current) throw new ConflictException('Reservation exists but its inventory balance is missing');
          return {
            balanceId: current.id,
            available: current.onHand - current.reserved - current.quarantined,
            reserved: current.reserved,
            alreadyProcessed: true,
          };
        }

        await tx.inventoryBalance.upsert({
          where: {
            variantId_warehouseId: {
              variantId: input.variantId,
              warehouseId: input.warehouseId,
            },
          },
          create: {
            variantId: input.variantId,
            warehouseId: input.warehouseId,
            onHand: 0,
            reserved: 0,
            quarantined: 0,
          },
          update: {},
        });

        const rows = await tx.$queryRaw<LockedBalance[]>`
          SELECT "id", "onHand", "reserved", "quarantined"
          FROM "InventoryBalance"
          WHERE "variantId" = ${input.variantId}::uuid
            AND "warehouseId" = ${input.warehouseId}::uuid
          FOR UPDATE
        `;
        const balance = rows[0];
        if (!balance) throw new NotFoundException('Inventory balance could not be locked');

        const available = balance.onHand - balance.reserved - balance.quarantined;
        if (available < input.quantity) throw new ConflictException('Insufficient available stock');

        const updated = await tx.inventoryBalance.update({
          where: { id: balance.id },
          data: { reserved: { increment: input.quantity } },
        });
        await tx.inventoryMovement.create({
          data: {
            variantId: input.variantId,
            warehouseId: input.warehouseId,
            movementType: 'RESERVATION',
            onHandDelta: 0,
            reservedDelta: input.quantity,
            quarantinedDelta: 0,
            referenceType: input.referenceType,
            referenceId: input.referenceId,
            idempotencyKey: input.idempotencyKey,
            requestFingerprint,
          },
        });

        return {
          balanceId: updated.id,
          available: updated.onHand - updated.reserved - updated.quarantined,
          reserved: updated.reserved,
          alreadyProcessed: false,
        };
      });
    } catch (error) {
      if (this.isPrismaCode(error, 'P2002') || this.isPrismaCode(error, 'P2034')) {
        const processed = await this.resolvePreviouslyProcessed(input, requestFingerprint);
        if (processed) return processed;
      }
      throw error;
    }
  }

  /** Releases an expired or failed checkout reservation exactly once. */
  async release(input: ReservationInput): Promise<ReservationResult> {
    this.validateInput(input);
    const requestFingerprint = this.fingerprint(input, 'release');

    try {
      return await this.runSerializable(async (tx) => {
        const prior = await tx.inventoryMovement.findUnique({
          where: { idempotencyKey: input.idempotencyKey },
        });
        const balance = await tx.inventoryBalance.findUnique({
          where: {
            variantId_warehouseId: {
              variantId: input.variantId,
              warehouseId: input.warehouseId,
            },
          },
        });
        if (!balance) throw new NotFoundException('Inventory balance not found');

        if (prior) {
          if (prior.requestFingerprint !== requestFingerprint) {
            throw new ConflictException('Idempotency key was already used for a different release request');
          }
          return {
            balanceId: balance.id,
            available: balance.onHand - balance.reserved - balance.quarantined,
            reserved: balance.reserved,
            alreadyProcessed: true,
          };
        }

        const rows = await tx.$queryRaw<LockedBalance[]>`
          SELECT "id", "onHand", "reserved", "quarantined"
          FROM "InventoryBalance"
          WHERE "id" = ${balance.id}::uuid
          FOR UPDATE
        `;
        const locked = rows[0];
        if (!locked) throw new NotFoundException('Inventory balance could not be locked');
        // The aggregate balance may include other orders' reservations. Only the
        // un-released amount for this exact order/reference may be released here.
        const reservationRows = await tx.$queryRaw<Array<{ remainingReserved: number }>>`
          SELECT COALESCE(SUM("reservedDelta"), 0)::int AS "remainingReserved"
          FROM "InventoryMovement"
          WHERE "variantId" = ${input.variantId}::uuid
            AND "warehouseId" = ${input.warehouseId}::uuid
            AND "referenceType" = ${input.referenceType}
            AND "referenceId" = ${input.referenceId}
        `;
        const remainingForReference = reservationRows[0]?.remainingReserved ?? 0;
        if (remainingForReference < input.quantity || locked.reserved < input.quantity) {
          throw new ConflictException('Cannot release more than this reference currently has reserved');
        }

        const updated = await tx.inventoryBalance.update({
          where: { id: locked.id },
          data: { reserved: { decrement: input.quantity } },
        });
        await tx.inventoryMovement.create({
          data: {
            variantId: input.variantId,
            warehouseId: input.warehouseId,
            movementType: 'RELEASE',
            onHandDelta: 0,
            reservedDelta: -input.quantity,
            quarantinedDelta: 0,
            referenceType: input.referenceType,
            referenceId: input.referenceId,
            idempotencyKey: input.idempotencyKey,
            requestFingerprint,
          },
        });

        return {
          balanceId: updated.id,
          available: updated.onHand - updated.reserved - updated.quarantined,
          reserved: updated.reserved,
          alreadyProcessed: false,
        };
      });
    } catch (error) {
      if (this.isPrismaCode(error, 'P2002') || this.isPrismaCode(error, 'P2034')) {
        const processed = await this.resolvePreviouslyProcessed(input, requestFingerprint);
        if (processed) return processed;
      }
      throw error;
    }
  }

  /**
   * Reserves a variant across one or more warehouses within the caller's
   * existing database transaction. The caller must create/bind the order in
   * the same transaction; this method is intentionally not an HTTP endpoint.
   * All selected balances are locked before allocation, and the operation is
   * all-or-nothing under the caller's transaction isolation level.
   */
  async reserveAcrossWarehousesInTransaction(
    tx: AtlasenTransactionClient,
    input: MultiWarehouseReservationInput,
  ): Promise<Array<{ warehouseId: string; warehouseCode: string; quantity: number; alreadyProcessed: boolean }>> {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(input.variantId) || !uuidPattern.test(input.referenceId)) {
      throw new BadRequestException('Variant and reference identifiers must be UUIDs');
    }
    if (!/^[A-Z]{2}$/.test(input.countryCode)
      || !Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > 100
      || !/^[A-Za-z0-9._-]{8,36}$/.test(input.idempotencyPrefix)
      || !/^[A-Za-z0-9._:-]{1,60}$/.test(input.referenceType)) {
      throw new BadRequestException('Invalid multi-warehouse reservation request');
    }

    const canonical = JSON.stringify({
      variantId: input.variantId,
      countryCode: input.countryCode,
      quantity: input.quantity,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
    });
    const requestFingerprint = createHash('sha256').update(canonical).digest('hex');
    const keyPrefix = `${input.idempotencyPrefix}:${input.variantId}:`;

    const prior = await tx.inventoryMovement.findMany({
      where: {
        referenceType: input.referenceType,
        referenceId: input.referenceId,
        idempotencyKey: { startsWith: keyPrefix },
        movementType: 'RESERVATION',
      },
      select: { warehouseId: true, reservedDelta: true, requestFingerprint: true, warehouse: { select: { code: true } } },
    });
    if (prior.length > 0) {
      if (prior.some((movement) => movement.requestFingerprint !== requestFingerprint)) {
        throw new ConflictException('Reservation idempotency prefix was already used for a different request');
      }
      const priorQuantity = prior.reduce((total, movement) => total + Math.max(0, movement.reservedDelta), 0);
      if (priorQuantity !== input.quantity) {
        throw new ConflictException('Existing reservation ledger does not match the requested quantity');
      }
      return prior.filter((movement) => movement.reservedDelta > 0).map((movement) => ({
        warehouseId: movement.warehouseId,
        warehouseCode: movement.warehouse.code,
        quantity: movement.reservedDelta,
        alreadyProcessed: true,
      }));
    }

    const balances = await tx.$queryRaw<LockedWarehouseBalance[]>`
      SELECT balance."id", balance."warehouseId", warehouse."code" AS "warehouseCode",
        warehouse."countryCode", balance."onHand", balance."reserved", balance."quarantined"
      FROM "InventoryBalance" AS balance
      INNER JOIN "Warehouse" AS warehouse ON warehouse."id" = balance."warehouseId"
      WHERE balance."variantId" = ${input.variantId}::uuid
        AND warehouse."countryCode" = ${input.countryCode}
      ORDER BY warehouse."code" ASC, balance."id" ASC
      FOR UPDATE OF balance
    `;

    let allocations: ReturnType<typeof allocateAcrossWarehouses>;
    try {
      allocations = allocateAcrossWarehouses(balances.map((balance) => ({ ...balance, priority: 100 })), input.countryCode, input.quantity);
    } catch (error) {
      if (error instanceof Error && 'code' in error) {
        const code = (error as { code: string }).code;
        if (code === 'INSUFFICIENT_STOCK' || code === 'NO_ELIGIBLE_WAREHOUSE') {
          throw new ConflictException('Insufficient stock across eligible warehouses');
        }
        throw new ConflictException('Inventory balances are inconsistent; reservation was rejected');
      }
      throw error;
    }

    const output: Array<{ warehouseId: string; warehouseCode: string; quantity: number; alreadyProcessed: boolean }> = [];
    for (const allocation of allocations) {
      const balance = balances.find((row) => row.warehouseId === allocation.warehouseId);
      if (!balance) throw new ConflictException('Locked inventory balance disappeared during allocation');
      await tx.inventoryBalance.update({
        where: { id: balance.id },
        data: { reserved: { increment: allocation.quantity } },
      });
      await tx.inventoryMovement.create({
        data: {
          variantId: input.variantId,
          warehouseId: allocation.warehouseId,
          movementType: 'RESERVATION',
          onHandDelta: 0,
          reservedDelta: allocation.quantity,
          quarantinedDelta: 0,
          referenceType: input.referenceType,
          referenceId: input.referenceId,
          idempotencyKey: `${keyPrefix}${allocation.warehouseId}`,
          requestFingerprint,
        },
      });
      output.push({ ...allocation, alreadyProcessed: false });
    }
    return output;
  }


  /** Releases all still-open reservations for one order line in the caller's transaction. */
  async releaseReservationAcrossWarehousesInTransaction(
    tx: AtlasenTransactionClient,
    input: MultiWarehouseReservationInput,
  ): Promise<Array<{ warehouseId: string; quantity: number; alreadyProcessed: boolean }>> {
    this.validateMultiWarehouseInput(input);
    const fingerprint = createHash('sha256').update(JSON.stringify({
      operation: 'release', variantId: input.variantId, countryCode: input.countryCode,
      quantity: input.quantity, referenceType: input.referenceType, referenceId: input.referenceId,
    })).digest('hex');
    const keyPrefix = `release:${input.idempotencyPrefix}:${input.variantId}:`;
    const prior = await tx.inventoryMovement.findMany({
      where: { referenceType: input.referenceType, referenceId: input.referenceId, movementType: 'RELEASE', idempotencyKey: { startsWith: keyPrefix } },
      select: { warehouseId: true, reservedDelta: true, requestFingerprint: true },
    });
    if (prior.length > 0) {
      if (prior.some((row) => row.requestFingerprint !== fingerprint)) {
        throw new ConflictException('Release idempotency prefix was reused for a different request');
      }
      return prior.map((row) => ({ warehouseId: row.warehouseId, quantity: Math.abs(row.reservedDelta), alreadyProcessed: true }));
    }

    const reservations = await tx.$queryRaw<Array<{ warehouseId: string; quantity: number }>>`
      SELECT movement."warehouseId", COALESCE(SUM(movement."reservedDelta"), 0)::int AS "quantity"
      FROM "InventoryMovement" AS movement
      WHERE movement."variantId" = ${input.variantId}::uuid
        AND movement."referenceType" = ${input.referenceType}
        AND movement."referenceId" = ${input.referenceId}
        AND movement."movementType" IN ('RESERVATION', 'RELEASE', 'SALE')
      GROUP BY movement."warehouseId"
      HAVING COALESCE(SUM(movement."reservedDelta"), 0) > 0
      ORDER BY movement."warehouseId" ASC
    `;
    if (reservations.length === 0) return [];
    const remainingQuantity = reservations.reduce((total, reservation) => total + reservation.quantity, 0);
    if (remainingQuantity > input.quantity) {
      throw new ConflictException('Open reservation quantity exceeds the original checkout quantity');
    }

    const output: Array<{ warehouseId: string; quantity: number; alreadyProcessed: boolean }> = [];
    for (const reservation of reservations) {
      const rows = await tx.$queryRaw<LockedBalance[]>`
        SELECT "id", "onHand", "reserved", "quarantined"
        FROM "InventoryBalance"
        WHERE "variantId" = ${input.variantId}::uuid AND "warehouseId" = ${reservation.warehouseId}::uuid
        FOR UPDATE
      `;
      const balance = rows[0];
      if (!balance || balance.reserved < reservation.quantity) {
        throw new ConflictException('Inventory reservation ledger and balance are inconsistent');
      }
      await tx.inventoryBalance.update({ where: { id: balance.id }, data: { reserved: { decrement: reservation.quantity } } });
      await tx.inventoryMovement.create({
        data: {
          variantId: input.variantId, warehouseId: reservation.warehouseId, movementType: 'RELEASE',
          onHandDelta: 0, reservedDelta: -reservation.quantity, quarantinedDelta: 0,
          referenceType: input.referenceType, referenceId: input.referenceId,
          idempotencyKey: `${keyPrefix}${reservation.warehouseId}`, requestFingerprint: fingerprint,
        },
      });
      output.push({ warehouseId: reservation.warehouseId, quantity: reservation.quantity, alreadyProcessed: false });
    }
    return output;
  }

  /** Consumes exactly the requested reserved quantity after confirmed payment, in the caller's transaction. */
  async commitReservationAcrossWarehousesInTransaction(
    tx: AtlasenTransactionClient,
    input: MultiWarehouseReservationInput,
  ): Promise<Array<{ warehouseId: string; quantity: number; alreadyProcessed: boolean }>> {
    this.validateMultiWarehouseInput(input);
    const fingerprint = createHash('sha256').update(JSON.stringify({
      operation: 'commit', variantId: input.variantId, countryCode: input.countryCode,
      quantity: input.quantity, referenceType: input.referenceType, referenceId: input.referenceId,
    })).digest('hex');
    const keyPrefix = `sale:${input.idempotencyPrefix}:${input.variantId}:`;
    const prior = await tx.inventoryMovement.findMany({
      where: { referenceType: input.referenceType, referenceId: input.referenceId, movementType: 'SALE', idempotencyKey: { startsWith: keyPrefix } },
      select: { warehouseId: true, onHandDelta: true, requestFingerprint: true },
    });
    if (prior.length > 0) {
      if (prior.some((row) => row.requestFingerprint !== fingerprint)) {
        throw new ConflictException('Sale idempotency prefix was reused for a different request');
      }
      return prior.map((row) => ({ warehouseId: row.warehouseId, quantity: Math.abs(row.onHandDelta), alreadyProcessed: true }));
    }

    const reservations = await tx.$queryRaw<Array<{ warehouseId: string; quantity: number }>>`
      SELECT movement."warehouseId", COALESCE(SUM(movement."reservedDelta"), 0)::int AS "quantity"
      FROM "InventoryMovement" AS movement
      WHERE movement."variantId" = ${input.variantId}::uuid
        AND movement."referenceType" = ${input.referenceType}
        AND movement."referenceId" = ${input.referenceId}
        AND movement."movementType" IN ('RESERVATION', 'RELEASE', 'SALE')
      GROUP BY movement."warehouseId"
      HAVING COALESCE(SUM(movement."reservedDelta"), 0) > 0
      ORDER BY movement."warehouseId" ASC
    `;
    const totalReserved = reservations.reduce((sum, row) => sum + row.quantity, 0);
    if (totalReserved !== input.quantity) {
      throw new ConflictException('The order does not have the exact reserved quantity required for capture');
    }

    const output: Array<{ warehouseId: string; quantity: number; alreadyProcessed: boolean }> = [];
    for (const reservation of reservations) {
      const rows = await tx.$queryRaw<LockedBalance[]>`
        SELECT "id", "onHand", "reserved", "quarantined"
        FROM "InventoryBalance"
        WHERE "variantId" = ${input.variantId}::uuid AND "warehouseId" = ${reservation.warehouseId}::uuid
        FOR UPDATE
      `;
      const balance = rows[0];
      if (!balance || balance.reserved < reservation.quantity || balance.onHand < reservation.quantity) {
        throw new ConflictException('Inventory reservation ledger and on-hand balance are inconsistent');
      }
      await tx.inventoryBalance.update({
        where: { id: balance.id },
        data: { reserved: { decrement: reservation.quantity }, onHand: { decrement: reservation.quantity } },
      });
      await tx.inventoryMovement.create({
        data: {
          variantId: input.variantId, warehouseId: reservation.warehouseId, movementType: 'SALE',
          onHandDelta: -reservation.quantity, reservedDelta: -reservation.quantity, quarantinedDelta: 0,
          referenceType: input.referenceType, referenceId: input.referenceId,
          idempotencyKey: `${keyPrefix}${reservation.warehouseId}`, requestFingerprint: fingerprint,
        },
      });
      output.push({ warehouseId: reservation.warehouseId, quantity: reservation.quantity, alreadyProcessed: false });
    }
    return output;
  }

  private validateMultiWarehouseInput(input: MultiWarehouseReservationInput): void {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidPattern.test(input.variantId) || !uuidPattern.test(input.referenceId)) {
      throw new BadRequestException('Variant and reference identifiers must be UUIDs');
    }
    if (!/^[A-Z]{2}$/.test(input.countryCode)
      || !Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > 100
      || !/^[A-Za-z0-9._-]{8,36}$/.test(input.idempotencyPrefix)
      || !/^[A-Za-z0-9._:-]{1,60}$/.test(input.referenceType)) {
      throw new BadRequestException('Invalid multi-warehouse reservation request');
    }
  }

}
