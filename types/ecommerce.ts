// E-commerce Types for VitaVege

export type StoreType = "restaurant" | "grocery" | "hybrid"
export type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "out_for_delivery" | "delivered" | "cancelled" | "refunded"
export type PaymentStatus = "pending" | "processing" | "completed" | "failed" | "refunded"
export type PaymentMethod = "card" | "mobile_money" | "cash_on_delivery" | "bank_transfer"
export type DeliveryStatus = "pending" | "assigned" | "picked_up" | "in_transit" | "delivered" | "failed"
export type InventoryTransactionType = "purchase" | "sale" | "adjustment" | "transfer" | "waste" | "return"
export type EcommerceRole = "super_admin" | "store_manager" | "inventory_manager" | "order_manager" | "delivery_manager" | "customer_support"

export interface Store {
  id: string
  name: string
  slug: string
  description: string | null
  type: StoreType
  logo_url: string | null
  banner_url: string | null
  address: string | null
  city: string | null
  region: string | null
  country: string
  phone: string | null
  email: string | null
  whatsapp: string | null
  operating_hours: Record<string, { open: string; close: string; closed: boolean }> | null
  delivery_enabled: boolean
  pickup_enabled: boolean
  dine_in_enabled: boolean
  min_order_amount: number
  delivery_fee: number
  max_delivery_distance_km: number | null
  average_prep_time_minutes: number
  delivery_zones: Record<string, unknown> | null
  accepts_online_payment: boolean
  accepts_cash_on_delivery: boolean
  payment_methods: PaymentMethod[] | null
  settings: Record<string, unknown> | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface InventoryItem {
  id: string
  store_id: string
  product_id: string | null
  menu_item_id: number | null
  name: string
  sku: string | null
  barcode: string | null
  description: string | null
  category: string
  unit: string
  selling_price: number
  cost_price: number | null
  discount_price: number | null
  discount_percentage: number | null
  tax_rate: number | null
  quantity_in_stock: number
  reorder_level: number
  is_perishable: boolean
  expiry_date: string | null
  image_url: string | null
  images: string[] | null
  is_available: boolean
  is_featured: boolean
  nutrition_info: Record<string, number> | null
  tags: string[] | null
  preparation_time_minutes: number | null
  max_daily_orders: number | null
  current_daily_orders: number | null
  created_at: string
  updated_at: string
  // Virtual field for cart compatibility
  unit_price?: number
}

export interface InventoryTransaction {
  id: string
  item_id: string
  store_id: string
  transaction_type: InventoryTransactionType
  quantity: number
  unit_cost: number | null
  total_cost: number | null
  reference_id: string | null
  notes: string | null
  performed_by: string
  created_at: string
}

export interface Customer {
  id: string
  user_id: string | null
  email: string
  phone: string | null
  first_name: string
  last_name: string
  default_address: Record<string, string> | null
  saved_addresses: Record<string, string>[] | null
  preferences: Record<string, any> | null
  loyalty_points: number
  total_orders: number
  total_spent: number
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  store_id: string
  customer_id: string
  status: OrderStatus
  order_type: "delivery" | "pickup" | "dine_in"
  subtotal: number
  tax_amount: number
  delivery_fee: number
  discount_amount: number
  total_amount: number
  payment_status: PaymentStatus
  payment_method: PaymentMethod | null
  delivery_address: Record<string, string> | null
  delivery_instructions: string | null
  scheduled_time: string | null
  estimated_delivery_time: string | null
  promo_code_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
  // Relations
  items?: OrderItem[]
  customer?: Customer
  store?: Store
  delivery?: DeliveryTracking
  payments?: PaymentTransaction[]
}

export interface OrderItem {
  id: string
  order_id: string
  item_id: string
  item_name: string
  quantity: number
  unit_price: number
  total_price: number
  special_instructions: string | null
  modifiers: Record<string, any> | null
  created_at: string
  // Relations
  item?: InventoryItem
}

export interface PaymentTransaction {
  id: string
  order_id: string
  amount: number
  currency: string
  payment_method: PaymentMethod
  payment_provider: string | null
  provider_transaction_id: string | null
  status: PaymentStatus
  metadata: Record<string, any> | null
  created_at: string
  updated_at: string
}

export interface DeliveryTracking {
  id: string
  order_id: string
  driver_name: string | null
  driver_phone: string | null
  driver_photo_url: string | null
  vehicle_type: string | null
  vehicle_number: string | null
  current_location: { lat: number; lng: number } | null
  status: DeliveryStatus
  picked_up_at: string | null
  delivered_at: string | null
  delivery_proof_url: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PromoCode {
  id: string
  store_id: string | null
  code: string
  description: string | null
  discount_type: "percentage" | "fixed"
  discount_value: number
  minimum_order: number | null
  maximum_discount: number | null
  usage_limit: number | null
  used_count: number
  valid_from: string
  valid_until: string
  is_active: boolean
  applicable_categories: string[] | null
  created_at: string
}

export interface OrderNotification {
  id: string
  order_id: string
  notification_type: "order_placed" | "order_confirmed" | "preparing" | "ready" | "out_for_delivery" | "delivered" | "cancelled"
  channel: "push" | "sms" | "email" | "whatsapp"
  recipient: string
  message: string
  sent_at: string | null
  delivered_at: string | null
  read_at: string | null
  status: "pending" | "sent" | "delivered" | "failed"
  created_at: string
}

export interface EcommerceRoleAssignment {
  id: string
  user_id: string
  store_id: string | null
  role: EcommerceRole
  permissions: string[] | null
  assigned_by: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface OrderStatusHistory {
  id: string
  order_id: string
  old_status: OrderStatus | null
  new_status: OrderStatus
  changed_by: string | null
  notes: string | null
  created_at: string
}

// Dashboard Stats
export interface EcommerceDashboardStats {
  totalOrders: number
  pendingOrders: number
  todayOrders: number
  todayRevenue: number
  weekRevenue: number
  monthRevenue: number
  lowStockItems: number
  outOfStockItems: number
  activeCustomers: number
  averageOrderValue: number
}

// Cart Types (for client-side)
export interface CartItem {
  item: InventoryItem
  quantity: number
  specialInstructions?: string
  modifiers?: Record<string, any>
}

export interface Cart {
  storeId: string
  items: CartItem[]
  promoCode?: PromoCode
  deliveryAddress?: Record<string, string>
  orderType: "delivery" | "pickup" | "dine_in"
  scheduledTime?: string
  notes?: string
}
