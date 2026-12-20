-- E-commerce System Tables for VitaVege
-- Includes: Orders, Inventory, Payments, Delivery, User Roles

-- =====================================================
-- E-COMMERCE USER ROLES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS ecommerce_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'customer', -- customer, manager, admin, delivery_agent
  permissions JSONB DEFAULT '{}',
  store_id UUID, -- For multi-store support
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, role)
);

-- =====================================================
-- STORES TABLE (For multi-store/restaurant support)
-- =====================================================
CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL DEFAULT 'restaurant', -- restaurant, grocery, both
  description TEXT,
  logo_url TEXT,
  banner_url TEXT,
  address TEXT,
  city VARCHAR(100),
  region VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Ghana',
  phone VARCHAR(50),
  email VARCHAR(255),
  whatsapp VARCHAR(50),
  operating_hours JSONB DEFAULT '{}',
  delivery_zones JSONB DEFAULT '[]', -- Array of delivery zone configs
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  accepts_online_payment BOOLEAN DEFAULT true,
  accepts_cash_on_delivery BOOLEAN DEFAULT true,
  payment_methods JSONB DEFAULT '["cash", "mobile_money"]',
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INVENTORY ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  menu_item_id BIGINT REFERENCES menu_items(id) ON DELETE SET NULL,
  sku VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  unit VARCHAR(50) DEFAULT 'piece', -- piece, kg, g, liter, ml, pack
  quantity_in_stock DECIMAL(10,2) DEFAULT 0,
  reorder_level DECIMAL(10,2) DEFAULT 10,
  cost_price DECIMAL(10,2),
  selling_price DECIMAL(10,2) NOT NULL,
  discount_price DECIMAL(10,2),
  discount_percentage DECIMAL(5,2),
  tax_rate DECIMAL(5,2) DEFAULT 0,
  image_url TEXT,
  images JSONB DEFAULT '[]',
  is_available BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  is_perishable BOOLEAN DEFAULT false,
  expiry_date DATE,
  barcode VARCHAR(100),
  tags JSONB DEFAULT '[]',
  nutrition_info JSONB DEFAULT '{}',
  preparation_time_minutes INTEGER,
  max_daily_orders INTEGER,
  current_daily_orders INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INVENTORY TRANSACTIONS (Stock movements)
-- =====================================================
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_item_id UUID NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  transaction_type VARCHAR(50) NOT NULL, -- purchase, sale, adjustment, waste, transfer, return
  quantity DECIMAL(10,2) NOT NULL,
  unit_cost DECIMAL(10,2),
  total_cost DECIMAL(10,2),
  reference_id UUID, -- Order ID or other reference
  reference_type VARCHAR(50), -- order, adjustment, purchase
  notes TEXT,
  performed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- CUSTOMERS TABLE (Extended user info for orders)
-- =====================================================
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  email VARCHAR(255),
  phone VARCHAR(50) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  default_address TEXT,
  addresses JSONB DEFAULT '[]', -- Array of saved addresses
  notes TEXT,
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(12,2) DEFAULT 0,
  loyalty_points INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ORDERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  store_id UUID REFERENCES stores(id),
  customer_id UUID REFERENCES customers(id),
  user_id UUID REFERENCES auth.users(id),
  
  -- Order type
  order_type VARCHAR(50) NOT NULL DEFAULT 'delivery', -- delivery, pickup, dine_in
  source VARCHAR(50) DEFAULT 'web', -- web, mobile, phone, whatsapp, in_store
  
  -- Order status
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, confirmed, preparing, ready, out_for_delivery, delivered, completed, cancelled, refunded
  payment_status VARCHAR(50) DEFAULT 'pending', -- pending, paid, failed, refunded, partial
  
  -- Amounts
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  tip_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  
  -- Discount/Promo
  promo_code VARCHAR(50),
  promo_id UUID,
  
  -- Customer info
  customer_name VARCHAR(255),
  customer_phone VARCHAR(50),
  customer_email VARCHAR(255),
  
  -- Delivery info
  delivery_address TEXT,
  delivery_instructions TEXT,
  delivery_latitude DECIMAL(10,8),
  delivery_longitude DECIMAL(11,8),
  estimated_delivery_time TIMESTAMP WITH TIME ZONE,
  actual_delivery_time TIMESTAMP WITH TIME ZONE,
  
  -- Pickup info
  pickup_time TIMESTAMP WITH TIME ZONE,
  
  -- Payment info
  payment_method VARCHAR(50), -- cash, mobile_money, card, bank_transfer
  payment_reference VARCHAR(255),
  payment_provider VARCHAR(50), -- paystack, flutterwave, mtn_momo, vodafone_cash
  
  -- Delivery agent
  delivery_agent_id UUID REFERENCES auth.users(id),
  delivery_agent_name VARCHAR(255),
  delivery_agent_phone VARCHAR(50),
  
  -- Timestamps
  confirmed_at TIMESTAMP WITH TIME ZONE,
  preparing_at TIMESTAMP WITH TIME ZONE,
  ready_at TIMESTAMP WITH TIME ZONE,
  picked_up_at TIMESTAMP WITH TIME ZONE,
  delivered_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  cancellation_reason TEXT,
  
  -- Additional
  notes TEXT,
  internal_notes TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  metadata JSONB DEFAULT '{}',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ORDER ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  inventory_item_id UUID REFERENCES inventory_items(id),
  product_id UUID REFERENCES products(id),
  menu_item_id BIGINT REFERENCES menu_items(id),
  
  name VARCHAR(255) NOT NULL,
  description TEXT,
  sku VARCHAR(100),
  quantity DECIMAL(10,2) NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  total_price DECIMAL(12,2) NOT NULL,
  
  -- Customizations
  options JSONB DEFAULT '[]', -- Size, add-ons, etc.
  special_instructions TEXT,
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- pending, preparing, ready, served
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PAYMENT TRANSACTIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES customers(id),
  
  transaction_reference VARCHAR(255) UNIQUE NOT NULL,
  external_reference VARCHAR(255), -- Provider's reference
  
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'GHS',
  
  payment_method VARCHAR(50) NOT NULL, -- mobile_money, card, bank_transfer, cash
  payment_provider VARCHAR(50), -- paystack, flutterwave, mtn_momo, vodafone_cash, airtel_money
  
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, processing, success, failed, refunded, cancelled
  
  -- Mobile Money specific
  mobile_number VARCHAR(50),
  mobile_network VARCHAR(50), -- mtn, vodafone, airtel
  
  -- Card specific
  card_last_four VARCHAR(4),
  card_brand VARCHAR(50),
  
  -- Response data
  provider_response JSONB DEFAULT '{}',
  error_message TEXT,
  
  -- Refund info
  refund_amount DECIMAL(12,2),
  refund_reason TEXT,
  refunded_at TIMESTAMP WITH TIME ZONE,
  
  metadata JSONB DEFAULT '{}',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- DELIVERY TRACKING TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS delivery_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  delivery_agent_id UUID REFERENCES auth.users(id),
  
  status VARCHAR(50) NOT NULL, -- assigned, picked_up, in_transit, arrived, delivered, failed
  
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  
  notes TEXT,
  photo_url TEXT, -- Proof of delivery
  signature_url TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- PROMO CODES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID REFERENCES stores(id),
  
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  
  discount_type VARCHAR(50) NOT NULL, -- percentage, fixed
  discount_value DECIMAL(10,2) NOT NULL,
  
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_discount_amount DECIMAL(10,2),
  
  usage_limit INTEGER,
  usage_count INTEGER DEFAULT 0,
  per_user_limit INTEGER DEFAULT 1,
  
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  
  applicable_to JSONB DEFAULT '{}', -- Categories, items, etc.
  
  is_active BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- ORDER STATUS HISTORY
-- =====================================================
CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  notes TEXT,
  changed_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS order_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  customer_id UUID REFERENCES customers(id),
  
  type VARCHAR(50) NOT NULL, -- order_placed, order_confirmed, order_ready, out_for_delivery, delivered, cancelled
  channel VARCHAR(50) NOT NULL, -- push, sms, email, whatsapp
  
  title VARCHAR(255),
  message TEXT NOT NULL,
  
  status VARCHAR(50) DEFAULT 'pending', -- pending, sent, failed, read
  sent_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  
  metadata JSONB DEFAULT '{}',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_ecommerce_roles_user ON ecommerce_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON stores(slug);
CREATE INDEX IF NOT EXISTS idx_stores_type ON stores(type);
CREATE INDEX IF NOT EXISTS idx_inventory_store ON inventory_items(store_id);
CREATE INDEX IF NOT EXISTS idx_inventory_sku ON inventory_items(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payment_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_reference ON payment_transactions(transaction_reference);
CREATE INDEX IF NOT EXISTS idx_delivery_order ON delivery_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON order_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_order ON order_notifications(order_id);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

-- Enable RLS
ALTER TABLE ecommerce_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_notifications ENABLE ROW LEVEL SECURITY;

-- Stores: Public read, admin write
CREATE POLICY "Anyone can view active stores" ON stores FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage stores" ON stores FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Inventory: Public read for available items, admin/manager write
CREATE POLICY "Anyone can view available inventory" ON inventory_items FOR SELECT USING (is_available = true);
CREATE POLICY "Staff can manage inventory" ON inventory_items FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);

-- Orders: Users can see their own, staff can see all
CREATE POLICY "Users can view their own orders" ON orders FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Staff can view all orders" ON orders FOR SELECT USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager', 'delivery_agent') AND is_active = true)
);
CREATE POLICY "Staff can update orders" ON orders FOR UPDATE USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager', 'delivery_agent') AND is_active = true)
);

-- Order items: Same as orders
CREATE POLICY "Users can view their order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Staff can view all order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);
CREATE POLICY "Insert order items with order" ON order_items FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Promo codes: Public read for active, admin write
CREATE POLICY "Anyone can view active promo codes" ON promo_codes FOR SELECT USING (is_active = true AND (valid_until IS NULL OR valid_until > NOW()));
CREATE POLICY "Admins can manage promo codes" ON promo_codes FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
);

-- E-commerce roles: Admin only
CREATE POLICY "Admins can manage ecommerce roles" ON ecommerce_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "Users can view their own roles" ON ecommerce_roles FOR SELECT USING (user_id = auth.uid());

-- Customers: Users can see/update their own
CREATE POLICY "Users can view their customer profile" ON customers FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update their customer profile" ON customers FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Staff can view all customers" ON customers FOR SELECT USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);

-- Notifications: Users see their own
CREATE POLICY "Users can view their notifications" ON order_notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Staff can manage notifications" ON order_notifications FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);

-- Payment transactions
CREATE POLICY "Users can view their payments" ON payment_transactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = payment_transactions.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Staff can view all payments" ON payment_transactions FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);

-- Delivery tracking
CREATE POLICY "Users can view their delivery tracking" ON delivery_tracking FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = delivery_tracking.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Delivery agents can manage tracking" ON delivery_tracking FOR ALL USING (
  delivery_agent_id = auth.uid()
  OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager', 'delivery_agent') AND is_active = true)
);

-- Inventory transactions: Staff only
CREATE POLICY "Staff can manage inventory transactions" ON inventory_transactions FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager') AND is_active = true)
);

-- Order status history
CREATE POLICY "Users can view their order history" ON order_status_history FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_status_history.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Staff can manage order history" ON order_status_history FOR ALL USING (
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND is_admin = true)
  OR EXISTS (SELECT 1 FROM ecommerce_roles WHERE user_id = auth.uid() AND role IN ('admin', 'manager', 'delivery_agent') AND is_active = true)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to generate order number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO counter FROM orders WHERE DATE(created_at) = CURRENT_DATE;
  new_number := 'VV-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate order number
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_order_number ON orders;
CREATE TRIGGER trigger_set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW
  EXECUTE FUNCTION set_order_number();

-- Function to update inventory on order
CREATE OR REPLACE FUNCTION update_inventory_on_order()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'confirmed' AND OLD.status = 'pending' THEN
    -- Deduct inventory
    UPDATE inventory_items
    SET quantity_in_stock = quantity_in_stock - oi.quantity,
        current_daily_orders = current_daily_orders + 1
    FROM order_items oi
    WHERE oi.order_id = NEW.id
      AND inventory_items.id = oi.inventory_item_id;
    
    -- Log transaction
    INSERT INTO inventory_transactions (inventory_item_id, transaction_type, quantity, reference_id, reference_type)
    SELECT oi.inventory_item_id, 'sale', -oi.quantity, NEW.id, 'order'
    FROM order_items oi
    WHERE oi.order_id = NEW.id AND oi.inventory_item_id IS NOT NULL;
  END IF;
  
  IF NEW.status = 'cancelled' AND OLD.status NOT IN ('cancelled', 'refunded') THEN
    -- Restore inventory
    UPDATE inventory_items
    SET quantity_in_stock = quantity_in_stock + oi.quantity,
        current_daily_orders = GREATEST(0, current_daily_orders - 1)
    FROM order_items oi
    WHERE oi.order_id = NEW.id
      AND inventory_items.id = oi.inventory_item_id;
    
    -- Log transaction
    INSERT INTO inventory_transactions (inventory_item_id, transaction_type, quantity, reference_id, reference_type)
    SELECT oi.inventory_item_id, 'return', oi.quantity, NEW.id, 'order_cancel'
    FROM order_items oi
    WHERE oi.order_id = NEW.id AND oi.inventory_item_id IS NOT NULL;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_update_inventory ON orders;
CREATE TRIGGER trigger_update_inventory
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_on_order();

-- Function to log order status changes
CREATE OR REPLACE FUNCTION log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status != OLD.status THEN
    INSERT INTO order_status_history (order_id, status, changed_by)
    VALUES (NEW.id, NEW.status, auth.uid());
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_log_order_status ON orders;
CREATE TRIGGER trigger_log_order_status
  AFTER UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION log_order_status_change();

-- =====================================================
-- SEED DATA: Default Store
-- =====================================================
INSERT INTO stores (name, slug, type, description, phone, email, whatsapp, is_active)
VALUES (
  'VitaVege Kitchen',
  'vitavege-kitchen',
  'restaurant',
  'Delicious plant-based meals prepared fresh and ready to enjoy.',
  '+233000000000',
  'orders@vitavege.com',
  '+233000000000',
  true
) ON CONFLICT (slug) DO NOTHING;

-- Create default grocery store
INSERT INTO stores (name, slug, type, description, phone, email, is_active)
VALUES (
  'VitaVege Grocery',
  'vitavege-grocery',
  'grocery',
  'Fresh plant-based groceries and ingredients for healthy cooking.',
  '+233000000000',
  'grocery@vitavege.com',
  true
) ON CONFLICT (slug) DO NOTHING;
