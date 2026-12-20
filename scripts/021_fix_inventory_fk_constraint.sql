-- Fix foreign key constraint for inventory_items.menu_item_id
-- This allows inventory items to be created independently without requiring a valid menu_item_id
-- The relationship can be optional or enforced at the application level

-- Step 1: Drop the existing foreign key constraint if it exists
ALTER TABLE inventory_items
DROP CONSTRAINT IF EXISTS inventory_items_menu_item_id_fkey;

-- Step 2: Recreate the foreign key constraint with proper handling
-- This allows NULL values for menu_item_id, preventing the constraint violation
ALTER TABLE inventory_items
ADD CONSTRAINT inventory_items_menu_item_id_fkey 
  FOREIGN KEY (menu_item_id) 
  REFERENCES menu_items(id) 
  ON DELETE SET NULL 
  ON UPDATE CASCADE;

-- Add comment explaining the relationship
COMMENT ON CONSTRAINT inventory_items_menu_item_id_fkey ON inventory_items IS 
'Foreign key linking inventory items to menu items. Allows NULL when inventory is not directly tied to a menu item.';
