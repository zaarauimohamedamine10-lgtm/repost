"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useCallback } from "react"
import apiClient from "./api-client"
import { useAuth } from "@/lib/auth-context"
import { v4 as uuidv4 } from "uuid"

interface CartContextType {
  items: any[]
  total: number
  isLoading: boolean
  addItem: (productId: number, quantity?: number) => Promise<void>
  removeItem: (cartItemId: number) => Promise<void>
  updateQuantity: (cartItemId: number, quantity: number) => Promise<void>
  refreshCart: () => Promise<void>
  itemCount: number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuth()
  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [sessionId, setSessionId] = useState<string>("")

  useEffect(() => {
    // Initialize session ID
    let sid = localStorage.getItem("cart_session_id")
    if (!sid) {
      sid = uuidv4()
      localStorage.setItem("cart_session_id", sid)
    }
    setSessionId(sid)
  }, [])

  const refreshCart = useCallback(async () => {
    if (!sessionId && !isAuthenticated) return

    try {
      const response = await apiClient.get<any>("/cart/list.php", {
        session_id: sessionId,
      })
      if (response.success && response.data) {
        setItems(response.data.items)
        setTotal(response.data.total)
      }
    } catch (error) {
      console.error("[v0] Cart refresh error:", error)
    } finally {
      setIsLoading(false)
    }
  }, [sessionId, isAuthenticated])

  useEffect(() => {
    if (sessionId) {
      refreshCart()
    }
  }, [sessionId, isAuthenticated, refreshCart])

  const addItem = async (productId: number, quantity = 1) => {
    try {
      const response = await apiClient.post("/cart/add.php", {
        product_id: productId,
        quantity,
        session_id: sessionId,
      })
      if (response.success) {
        await refreshCart()
      }
    } catch (error) {
      console.error("[v0] Add to cart error:", error)
    }
  }

  const removeItem = async (cartItemId: number) => {
    try {
      const response = await apiClient.post("/cart/remove.php", { id: cartItemId })
      if (response.success) {
        await refreshCart()
      }
    } catch (error) {
      console.error("[v0] Remove from cart error:", error)
    }
  }

  const updateQuantity = async (cartItemId: number, quantity: number) => {
    try {
      const response = await apiClient.post("/cart/update.php", { id: cartItemId, quantity })
      if (response.success) {
        await refreshCart()
      }
    } catch (error) {
      console.error("[v0] Update cart quantity error:", error)
    }
  }

  const value = {
    items,
    total,
    isLoading,
    addItem,
    removeItem,
    updateQuantity,
    refreshCart,
    itemCount: items.reduce((acc, item) => acc + item.quantity, 0),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
