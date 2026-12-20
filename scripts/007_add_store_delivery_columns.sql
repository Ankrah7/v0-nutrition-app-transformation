-- Add missing delivery columns to stores table
ALTER TABLE stores 
ADD COLUMN IF NOT EXISTS delivery_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS pickup_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS dine_in_enabled boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS average_prep_time_minutes integer DEFAULT 30,
ADD COLUMN IF NOT EXISTS max_delivery_distance_km numeric(5,2) DEFAULT 10.00;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_stores_delivery_enabled ON stores(delivery_enabled);
CREATE INDEX IF NOT EXISTS idx_stores_pickup_enabled ON stores(pickup_enabled);
