"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import type { InventoryItem, Cart, CartItem, PromoCode, Store } from "@/types/ecommerce"

interface CartContextType {
  cart: Cart | null
  items: CartItem[]
  itemCount: number
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  store: Store | null
  isLoading: boolean
  addItem: (item: InventoryItem, quantity?: number, specialInstructions?: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  removeItem: (itemId: string) => void
  clearCart: () => void
  setStore: (store: Store) => void
  setOrderType: (type: "delivery" | "pickup" | "dine_in") => void
  setDeliveryAddress: (address: Record<string, string>) => void
  setPromoCode: (promo: PromoCode | undefined) => void
  setNotes: (notes: string) => void
  setScheduledTime: (time: string | undefined) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [store, setStoreState] = useState<Store | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("vitavege_cart")
    const savedStore = localStorage.getItem("vitavege_cart_store")
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart))
      } catch (e) {
        localStorage.removeItem("vitavege_cart")
      }
    }
    if (savedStore) {
      try {
        setStoreState(JSON.parse(savedStore))
      } catch (e) {
        localStorage.removeItem("vitavege_cart_store")
      }
    }
    setIsLoading(false)
  }, [])

  // Save cart to localStorage on change
  useEffect(() => {
    if (cart) {
      localStorage.setItem("vitavege_cart", JSON.stringify(cart))
    } else {
      localStorage.removeItem("vitavege_cart")
    }
  }, [cart])

  useEffect(() => {
    if (store) {
      localStorage.setItem("vitavege_cart_store", JSON.stringify(store))
    } else {
      localStorage.removeItem("vitavege_cart_store")
    }
  }, [store])

  const items = cart?.items || []
  
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const subtotal = items.reduce((sum, item) => sum + ((item.item.unit_price || item.item.selling_price || 0) * item.quantity), 0)

  const deliveryFee = cart?.orderType === "delivery" && store 
    ? (store.delivery_fee || 0)
    : 0

  const discount = cart?.promoCode 
    ? cart.promoCode.discount_type === "percentage"
      ? Math.min(subtotal * (cart.promoCode.discount_value / 100), cart.promoCode.maximum_discount || Infinity)
      : Math.min(cart.promoCode.discount_value, cart.promoCode.maximum_discount || Infinity)
    : 0

  const total = Math.max(0, subtotal + deliveryFee - discount)

  const setStore = (newStore: Store) => {
    // If switching stores, clear cart
    if (store && store.id !== newStore.id && cart && cart.items.length > 0) {
      if (confirm("Switching stores will clear your cart. Continue?")) {
        setCart({
          storeId: newStore.id,
          items: [],
          orderType: newStore.delivery_enabled ? "delivery" : "pickup"
        })
        setStoreState(newStore)
      }
    } else {
      setStoreState(newStore)
      if (!cart) {
        setCart({
          storeId: newStore.id,
          items: [],
          orderType: newStore.delivery_enabled ? "delivery" : "pickup"
        })
      }
    }
  }

  const addItem = (item: InventoryItem, quantity: number = 1, specialInstructions?: string) => {
    // Auto-initialize cart if not exists
    if (!cart) {
      setCart({
        storeId: item.store_id,
        items: [{ item, quantity, specialInstructions }],
        orderType: "pickup"
      })
      return
    }

    // Check if item is from the same store
    if (store && item.store_id !== store.id) {
      if (typeof window !== 'undefined' && confirm("This item is from a different store. Switch stores and clear cart?")) {
        setCart({
          storeId: item.store_id,
          items: [{ item, quantity, specialInstructions }],
          orderType: "pickup"
        })
        return
      }
      return
    }

    setCart(prev => {
      if (!prev) {
        return {
          storeId: item.store_id,
          items: [{ item, quantity, specialInstructions }],
          orderType: "pickup"
        }
      }

      const existingIndex = prev.items.findIndex(i => i.item.id === item.id)
      
      if (existingIndex >= 0) {
        const newItems = [...prev.items]
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + quantity,
          specialInstructions: specialInstructions || newItems[existingIndex].specialInstructions
        }
        return { ...prev, items: newItems }
      }

      return {
        ...prev,
        items: [...prev.items, { item, quantity, specialInstructions }]
      }
    })
  }

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId)
      return
    }

    setCart(prev => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.map(i => 
          i.item.id === itemId ? { ...i, quantity } : i
        )
      }
    })
  }

  const removeItem = (itemId: string) => {
    setCart(prev => {
      if (!prev) return prev
      return {
        ...prev,
        items: prev.items.filter(i => i.item.id !== itemId)
      }
    })
  }

  const clearCart = () => {
    setCart(null)
    setStoreState(null)
    localStorage.removeItem("vitavege_cart")
    localStorage.removeItem("vitavege_cart_store")
  }

  const setOrderType = (type: "delivery" | "pickup" | "dine_in") => {
    setCart(prev => prev ? { ...prev, orderType: type } : prev)
  }

  const setDeliveryAddress = (address: Record<string, string>) => {
    setCart(prev => prev ? { ...prev, deliveryAddress: address } : prev)
  }

  const setPromoCode = (promo: PromoCode | undefined) => {
    setCart(prev => prev ? { ...prev, promoCode: promo } : prev)
  }

  const setNotes = (notes: string) => {
    setCart(prev => prev ? { ...prev, notes } : prev)
  }

  const setScheduledTime = (time: string | undefined) => {
    setCart(prev => prev ? { ...prev, scheduledTime: time } : prev)
  }

  return (
    <CartContext.Provider value={{
      cart,
      items,
      itemCount,
      subtotal,
      deliveryFee,
      discount,
      total,
      store,
      isLoading,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      setStore,
      setOrderType,
      setDeliveryAddress,
      setPromoCode,
      setNotes,
      setScheduledTime
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
