-- Add variants column to menu_items for product variants with custom prices
-- Variants structure: [{ type: "size", name: "Large", price: "25.00" }, { type: "protein", name: "With Chicken", price: "35.00" }]

ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb;

-- Add has_variants boolean for quick filtering
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS has_variants BOOLEAN DEFAULT false;

-- Add base_price column for when variants are used (the price column becomes display-only)
ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS base_price NUMERIC(10,2);

-- Comment for clarity
COMMENT ON COLUMN menu_items.variants IS 'Array of variant objects: [{ type: "size"|"protein"|"addon"|"custom", name: "Variant Name", price: "10.00", description?: "optional description" }]';
COMMENT ON COLUMN menu_items.has_variants IS 'Quick flag to check if item has variants without parsing JSON';
COMMENT ON COLUMN menu_items.base_price IS 'Base price when variants exist, for calculations';

-- Update existing items to initialize variants
UPDATE menu_items SET variants = '[]'::jsonb WHERE variants IS NULL;
UPDATE menu_items SET has_variants = false WHERE has_variants IS NULL;
