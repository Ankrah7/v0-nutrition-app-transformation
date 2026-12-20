-- Remove the foreign key constraint on inventory_items.menu_item_id
-- This allows inventory_items to exist independently of menu_items
-- and prevents constraint violations when creating menu items

-- First, check if the constraint exists and drop it
ALTER TABLE IF EXISTS inventory_items 
DROP CONSTRAINT IF EXISTS inventory_items_menu_item_id_fkey;

-- Verify the constraint was removed
-- The menu_item_id column will remain but without the FK constraint
-- This allows menu_items to be created without requiring inventory records
