-- Add delivery address fields to user_preferences table
-- This allows users to save their delivery information for faster checkout

-- Add delivery address columns
ALTER TABLE user_preferences
ADD COLUMN IF NOT EXISTS delivery_full_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS delivery_phone VARCHAR(50),
ADD COLUMN IF NOT EXISTS delivery_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_city VARCHAR(100) DEFAULT 'Accra',
ADD COLUMN IF NOT EXISTS delivery_region VARCHAR(100) DEFAULT 'Greater Accra',
ADD COLUMN IF NOT EXISTS delivery_notes TEXT,
ADD COLUMN IF NOT EXISTS delivery_latitude NUMERIC,
ADD COLUMN IF NOT EXISTS delivery_longitude NUMERIC,
ADD COLUMN IF NOT EXISTS preferred_payment_method VARCHAR(50) DEFAULT 'mobile_money',
ADD COLUMN IF NOT EXISTS preferred_delivery_method VARCHAR(50) DEFAULT 'delivery';

-- Add saved addresses array for multiple addresses
ALTER TABLE user_preferences
ADD COLUMN IF NOT EXISTS saved_addresses JSONB DEFAULT '[]'::jsonb;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_delivery ON user_preferences(user_id) WHERE delivery_address IS NOT NULL;

-- Comment on columns
COMMENT ON COLUMN user_preferences.delivery_full_name IS 'User full name for delivery';
COMMENT ON COLUMN user_preferences.delivery_phone IS 'Contact phone for delivery';
COMMENT ON COLUMN user_preferences.delivery_address IS 'Primary delivery address';
COMMENT ON COLUMN user_preferences.saved_addresses IS 'Array of saved delivery addresses';
COMMENT ON COLUMN user_preferences.preferred_payment_method IS 'Preferred payment method: mobile_money, card, cash_on_delivery';
COMMENT ON COLUMN user_preferences.preferred_delivery_method IS 'Preferred delivery method: delivery, pickup';
