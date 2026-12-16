-- Read-only PostgreSQL preflight. Safe to paste into a PostgreSQL/Supabase SQL editor.
-- It checks connection identity/version and whether the public schema has the expected baseline objects.
SELECT
  current_database() AS database_name,
  current_user AS database_user,
  current_setting('server_version') AS server_version,
  current_schema() AS current_schema,
  current_setting('transaction_read_only') AS transaction_read_only;

SELECT
  to_regclass('public."Product"') AS product_table,
  to_regclass('public."Order"') AS order_table,
  to_regclass('public."ShipmentItem"') AS shipment_item_table,
  to_regclass('public."ReturnRequest"') AS return_request_table,
  to_regclass('public."ReturnEvent"') AS return_event_table;

SELECT
  has_schema_privilege(current_user, 'public', 'USAGE') AS can_use_public_schema,
  has_schema_privilege(current_user, 'public', 'CREATE') AS can_create_in_public_schema,
  has_database_privilege(current_user, current_database(), 'CONNECT') AS can_connect_to_database;

-- This file deliberately does not create/drop tables or change privileges.
-- For the full schema, use the reviewed Prisma baseline process, not hand-written partial DDL.
