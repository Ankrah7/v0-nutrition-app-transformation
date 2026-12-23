-- Cloud grocery lists shared by web and mobile. Apply once to their shared database.
BEGIN;
CREATE TABLE IF NOT EXISTS public.saved_grocery_lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'My Grocery List',
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  bulk_order_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.saved_grocery_lists ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS grocery_owner_access ON public.saved_grocery_lists;
CREATE POLICY grocery_owner_access ON public.saved_grocery_lists
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.saved_grocery_lists FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_grocery_lists TO authenticated;
-- Preserve the existing web admin workflow.
DROP POLICY IF EXISTS grocery_owner_guard ON public.saved_grocery_lists;
CREATE POLICY grocery_owner_guard ON public.saved_grocery_lists AS RESTRICTIVE
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true));
DROP POLICY IF EXISTS grocery_admin_access ON public.saved_grocery_lists;
CREATE POLICY grocery_admin_access ON public.saved_grocery_lists FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true));
CREATE OR REPLACE FUNCTION public.touch_grocery_updated_at() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS grocery_updated_at ON public.saved_grocery_lists;
CREATE TRIGGER grocery_updated_at BEFORE UPDATE ON public.saved_grocery_lists
  FOR EACH ROW EXECUTE FUNCTION public.touch_grocery_updated_at();
CREATE INDEX IF NOT EXISTS grocery_user_updated ON public.saved_grocery_lists(user_id, updated_at DESC);

-- A token belongs to exactly one account, with support for multiple devices.
CREATE TABLE IF NOT EXISTS public.mobile_push_devices (
  token text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mobile_push_devices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mobile_push_devices FROM anon, authenticated;
GRANT ALL ON public.mobile_push_devices TO service_role;

-- Durable per-device outbox. Only server-side service-role code can read it.
CREATE TABLE IF NOT EXISTS public.mobile_push_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  token text NOT NULL REFERENCES public.mobile_push_devices(token) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','receipt','sent','failed')),
  ticket_id text,
  attempts integer NOT NULL DEFAULT 0,
  available_at timestamptz NOT NULL DEFAULT now(),
  lease_until timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.mobile_push_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.mobile_push_outbox FROM anon, authenticated;
GRANT ALL ON public.mobile_push_outbox TO service_role;
CREATE INDEX IF NOT EXISTS mobile_push_due ON public.mobile_push_outbox(available_at) WHERE status IN ('pending','receipt');

CREATE OR REPLACE FUNCTION public.enqueue_mobile_order_push() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE heading text; message text;
BEGIN
  IF NEW.user_id IS NULL THEN RETURN NEW; END IF;
  IF NEW.payment_status IS DISTINCT FROM OLD.payment_status AND NEW.payment_status IN ('paid','completed') THEN
    heading := 'Payment confirmed';
    message := CASE WHEN NEW.status = 'cancelled'
      THEN 'Payment received for cancelled order ' || NEW.order_number || '. Please contact support for a refund review.'
      ELSE 'Payment received for order ' || NEW.order_number || '.' END;
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    heading := CASE NEW.status
      WHEN 'confirmed' THEN 'Order confirmed' WHEN 'preparing' THEN 'Preparing your order'
      WHEN 'ready' THEN 'Order ready' WHEN 'out_for_delivery' THEN 'Order on its way'
      WHEN 'delivered' THEN 'Order delivered' WHEN 'cancelled' THEN 'Order cancelled' ELSE NULL END;
    message := 'Order ' || NEW.order_number || ': ' || replace(NEW.status, '_', ' ') || '.';
  END IF;
  IF heading IS NOT NULL THEN
    INSERT INTO public.mobile_push_outbox(user_id, order_id, token, title, body)
      SELECT NEW.user_id, NEW.id, token, heading, message
      FROM public.mobile_push_devices WHERE user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS mobile_order_push ON public.orders;
CREATE TRIGGER mobile_order_push AFTER UPDATE OF status, payment_status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.enqueue_mobile_order_push();

CREATE OR REPLACE FUNCTION public.claim_mobile_push_batch() RETURNS SETOF public.mobile_push_outbox
LANGUAGE sql SECURITY DEFINER SET search_path = '' AS $$
  UPDATE public.mobile_push_outbox SET lease_until = now() + interval '2 minutes', attempts = attempts + 1
  WHERE id IN (
    SELECT id FROM public.mobile_push_outbox
    WHERE status IN ('pending','receipt') AND available_at <= now()
      AND (lease_until IS NULL OR lease_until < now())
    ORDER BY available_at LIMIT 25 FOR UPDATE SKIP LOCKED
  ) RETURNING *;
$$;
REVOKE ALL ON FUNCTION public.claim_mobile_push_batch() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_mobile_push_batch() TO service_role;
COMMIT;
