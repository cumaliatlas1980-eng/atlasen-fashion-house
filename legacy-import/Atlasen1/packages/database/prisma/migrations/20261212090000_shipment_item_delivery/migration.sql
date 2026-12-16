-- Order-line delivery ledger. This records what was actually shipped per carrier consignment.
CREATE TABLE IF NOT EXISTS "ShipmentItem" (
  "id" UUID NOT NULL,
  "shipmentId" UUID NOT NULL,
  "orderItemId" UUID NOT NULL,
  "quantity" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ShipmentItem_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ShipmentItem_quantity_positive_chk" CHECK ("quantity" > 0),
  CONSTRAINT "ShipmentItem_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "Shipment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ShipmentItem_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "OrderItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "ShipmentItem_shipmentId_orderItemId_key" ON "ShipmentItem"("shipmentId", "orderItemId");
CREATE INDEX IF NOT EXISTS "ShipmentItem_orderItemId_idx" ON "ShipmentItem"("orderItemId");

-- Serialize allocation changes on the order-item row to prevent total shipped quantity exceeding the order.
CREATE OR REPLACE FUNCTION public.atlasen_enforce_shipment_item_quantity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  ordered_quantity INTEGER;
  allocated_quantity INTEGER;
  shipment_order_id UUID;
  order_item_order_id UUID;
BEGIN
  SELECT "orderId" INTO shipment_order_id
  FROM "Shipment"
  WHERE "id" = NEW."shipmentId";

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shipment item references an unknown shipment' USING ERRCODE = '23503';
  END IF;

  SELECT "quantity", "orderId" INTO ordered_quantity, order_item_order_id
  FROM "OrderItem"
  WHERE "id" = NEW."orderItemId"
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Shipment item references an unknown order item' USING ERRCODE = '23503';
  END IF;

  IF shipment_order_id IS DISTINCT FROM order_item_order_id THEN
    RAISE EXCEPTION 'Shipment and order item must belong to the same order'
      USING ERRCODE = '23514', CONSTRAINT = 'ShipmentItem_same_order_check';
  END IF;

  SELECT COALESCE(SUM("quantity"), 0)::INTEGER INTO allocated_quantity
  FROM "ShipmentItem"
  WHERE "orderItemId" = NEW."orderItemId"
    AND "id" IS DISTINCT FROM NEW."id";

  IF allocated_quantity + NEW."quantity" > ordered_quantity THEN
    RAISE EXCEPTION 'Total shipment quantity exceeds ordered quantity'
      USING ERRCODE = '23514', CONSTRAINT = 'ShipmentItem_total_quantity_check';
  END IF;

  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS "ShipmentItem_quantity_guard" ON "ShipmentItem";
CREATE TRIGGER "ShipmentItem_quantity_guard"
BEFORE INSERT OR UPDATE OF "shipmentId", "orderItemId", "quantity" ON "ShipmentItem"
FOR EACH ROW EXECUTE FUNCTION public.atlasen_enforce_shipment_item_quantity();
