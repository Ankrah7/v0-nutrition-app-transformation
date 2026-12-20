-- Migration: Link menu_items to inventory_items for e-commerce integration
-- Also add external_url support for menu items

-- Add columns to menu_items for e-commerce integration
ALTER TABLE menu_items 
ADD COLUMN IF NOT EXISTS inventory_item_id UUID REFERENCES inventory_items(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS external_order_url TEXT,
ADD COLUMN IF NOT EXISTS order_type TEXT DEFAULT 'internal' CHECK (order_type IN ('internal', 'external', 'call', 'whatsapp')),
ADD COLUMN IF NOT EXISTS whatsapp_number TEXT,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS preparation_time_minutes INTEGER DEFAULT 30,
ADD COLUMN IF NOT EXISTS max_daily_quantity INTEGER,
ADD COLUMN IF NOT EXISTS available_from TIME,
ADD COLUMN IF NOT EXISTS available_until TIME;

-- Create index for inventory lookup
CREATE INDEX IF NOT EXISTS idx_menu_items_inventory ON menu_items(inventory_item_id);

-- Create a default VitaVege Kitchen store if not exists
INSERT INTO stores (
  name, 
  slug, 
  description, 
  type, 
  city, 
  region, 
  country, 
  delivery_enabled, 
  pickup_enabled, 
  dine_in_enabled,
  is_active
) VALUES (
  'VitaVege Kitchen',
  'vitavege-kitchen',
  'Delicious plant-based meals prepared fresh and ready to enjoy. Wholesome stews, nourishing soups, and traditional meals.',
  'restaurant',
  'Accra',
  'Greater Accra',
  'Ghana',
  true,
  true,
  false,
  true
) ON CONFLICT (slug) DO NOTHING;

-- Function to sync menu_items to inventory_items
CREATE OR REPLACE FUNCTION sync_menu_item_to_inventory()
RETURNS TRIGGER AS $$
DECLARE
  kitchen_store_id UUID;
  inv_item_id UUID;
  price_numeric NUMERIC;
BEGIN
  -- Get the VitaVege Kitchen store ID
  SELECT id INTO kitchen_store_id FROM stores WHERE slug = 'vitavege-kitchen' LIMIT 1;
  
  -- Parse price from text to numeric (handle GHS prefix and commas)
  price_numeric := COALESCE(
    NULLIF(REGEXP_REPLACE(COALESCE(NEW.price, '0'), '[^0-9.]', '', 'g'), '')::NUMERIC,
    0
  );
  
  -- Only sync if order_type is 'internal' and store exists
  IF (NEW.order_type IS NULL OR NEW.order_type = 'internal') AND kitchen_store_id IS NOT NULL THEN
    -- Check if inventory item already exists for this menu item
    IF NEW.inventory_item_id IS NULL THEN
      -- Create new inventory item
      INSERT INTO inventory_items (
        store_id,
        menu_item_id,
        name,
        description,
        sku,
        category,
        selling_price,
        cost_price,
        quantity_in_stock,
        unit,
        is_available,
        image_url
      ) VALUES (
        kitchen_store_id,
        NEW.id,
        NEW.name,
        NEW.description,
        'MENU-' || NEW.id,
        NEW.category,
        price_numeric,
        price_numeric * 0.6,
        CASE WHEN NEW.in_stock THEN 100 ELSE 0 END,
        'portion',
        COALESCE(NEW.in_stock, true),
        NEW.image
      ) RETURNING id INTO inv_item_id;
      
      -- Update the menu item with the inventory item ID
      NEW.inventory_item_id := inv_item_id;
    ELSE
      -- Update existing inventory item
      UPDATE inventory_items SET
        name = NEW.name,
        description = NEW.description,
        category = NEW.category,
        selling_price = price_numeric,
        is_available = COALESCE(NEW.in_stock, true),
        image_url = NEW.image,
        updated_at = NOW()
      WHERE id = NEW.inventory_item_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for menu item sync
DROP TRIGGER IF EXISTS trigger_sync_menu_to_inventory ON menu_items;
CREATE TRIGGER trigger_sync_menu_to_inventory
  BEFORE INSERT OR UPDATE ON menu_items
  FOR EACH ROW
  EXECUTE FUNCTION sync_menu_item_to_inventory();

-- Sync existing menu items to inventory (only those without external links)
DO $$
DECLARE
  kitchen_store_id UUID;
  menu_item RECORD;
  inv_item_id UUID;
  price_numeric NUMERIC;
BEGIN
  SELECT id INTO kitchen_store_id FROM stores WHERE slug = 'vitavege-kitchen' LIMIT 1;
  
  IF kitchen_store_id IS NOT NULL THEN
    FOR menu_item IN 
      SELECT * FROM menu_items 
      WHERE inventory_item_id IS NULL 
      AND (order_type IS NULL OR order_type = 'internal')
    LOOP
      -- Parse price from text to numeric
      price_numeric := COALESCE(
        NULLIF(REGEXP_REPLACE(COALESCE(menu_item.price, '0'), '[^0-9.]', '', 'g'), '')::NUMERIC,
        0
      );
      
      INSERT INTO inventory_items (
        store_id,
        menu_item_id,
        name,
        description,
        sku,
        category,
        selling_price,
        cost_price,
        quantity_in_stock,
        unit,
        is_available,
        image_url
      ) VALUES (
        kitchen_store_id,
        menu_item.id,
        menu_item.name,
        menu_item.description,
        'MENU-' || menu_item.id,
        menu_item.category,
        price_numeric,
        price_numeric * 0.6,
        CASE WHEN menu_item.in_stock THEN 100 ELSE 0 END,
        'portion',
        COALESCE(menu_item.in_stock, true),
        menu_item.image
      ) RETURNING id INTO inv_item_id;
      
      UPDATE menu_items SET inventory_item_id = inv_item_id WHERE id = menu_item.id;
    END LOOP;
  END IF;
END $$;

-- Grant permissions
GRANT ALL ON menu_items TO authenticated;
GRANT ALL ON inventory_items TO authenticated;
