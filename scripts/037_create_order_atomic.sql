-- 037_create_order_atomic.sql
-- Atomic order + order_items creation so a failed line-item insert can never
-- leave behind an empty orphan row in public.orders.
-- Re-runnable safely against Supabase PostgreSQL.

CREATE OR REPLACE FUNCTION public.create_order_with_items(
  p_user_id UUID,
  p_order_number VARCHAR,
  p_order_type VARCHAR,
  p_source VARCHAR,
  p_payment_method VARCHAR,
  p_subtotal DECIMAL,
  p_delivery_fee DECIMAL,
  p_discount_amount DECIMAL,
  p_promo_code VARCHAR,
  p_promo_id UUID,
  p_total_amount DECIMAL,
  p_customer_name VARCHAR,
  p_customer_phone VARCHAR,
  p_customer_email VARCHAR,
  p_delivery_address TEXT,
  p_notes TEXT,
  p_items JSONB
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_order public.orders;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Unauthorized order creation';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item';
  END IF;

  INSERT INTO public.orders (
    user_id,
    order_number,
    order_type,
    source,
    status,
    payment_status,
    payment_method,
    subtotal,
    delivery_fee,
    discount_amount,
    promo_code,
    promo_id,
    total_amount,
    customer_name,
    customer_phone,
    customer_email,
    delivery_address,
    notes
  )
  VALUES (
    p_user_id,
    p_order_number,
    p_order_type,
    COALESCE(p_source, 'mobile'),
    'pending',
    'pending',
    p_payment_method,
    p_subtotal,
    p_delivery_fee,
    p_discount_amount,
    p_promo_code,
    p_promo_id,
    p_total_amount,
    p_customer_name,
    p_customer_phone,
    p_customer_email,
    p_delivery_address,
    p_notes
  )
  RETURNING * INTO v_order;

  INSERT INTO public.order_items (
    order_id,
    menu_item_id,
    name,
    quantity,
    unit_price,
    total_price
  )
  SELECT
    v_order.id,
    (item->>'menu_item_id')::BIGINT,
    item->>'name',
    (item->>'quantity')::DECIMAL,
    (item->>'unit_price')::DECIMAL,
    (item->>'total_price')::DECIMAL
  FROM jsonb_array_elements(p_items) AS item;

  RETURN v_order;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_order_with_items(
  UUID, VARCHAR, VARCHAR, VARCHAR, VARCHAR,
  DECIMAL, DECIMAL, DECIMAL, VARCHAR, UUID,
  DECIMAL, VARCHAR, VARCHAR, VARCHAR, TEXT, TEXT, JSONB
) TO authenticated;
