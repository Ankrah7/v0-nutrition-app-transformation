-- Add RLS policies for menu_items to allow admin users to insert/update/delete

-- Policy for authenticated users to insert menu items (admin check done at app level)
CREATE POLICY "Authenticated users can insert menu items"
ON menu_items
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Policy for authenticated users to update menu items
CREATE POLICY "Authenticated users can update menu items"
ON menu_items
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Policy for authenticated users to delete menu items
CREATE POLICY "Authenticated users can delete menu items"
ON menu_items
FOR DELETE
TO authenticated
USING (true);
