-- Add explicit product storytelling fields for the ATLASEN collection catalogue.
ALTER TABLE products ADD COLUMN IF NOT EXISTS tag text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS summary text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS design_story text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS material_target text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS fit_target text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS signature_details jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE products ADD COLUMN IF NOT EXISTS development_note text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS target_weight_label text;
