"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import apiClient from "./api-client"
import type { User, LoginCredentials, RegisterData, AuthResponse } from "./types"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  refreshUser: () => Promise<void>
  hasPermission: (permission: string) => boolean
  isAdmin: () => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing token and validate user
    const initAuth = async () => {
      const token = apiClient.getToken()
      if (token) {
        await refreshUser()
      } else {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const refreshUser = async () => {
    try {
      const response = await apiClient.get<User>("/auth/me.php")
      if (response.success && response.data) {
        setUser(response.data)
      } else {
        // Token is invalid, clear it
        apiClient.setToken(null)
        setUser(null)
      }
    } catch (error) {
      apiClient.setToken(null)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await apiClient.post<AuthResponse>("/auth/login.php", credentials)

      if (response.success && response.data) {
        apiClient.setToken(response.data.token)
        setUser(response.data.user)
        return { success: true }
      } else {
        return { success: false, error: response.error || "Login failed" }
      }
    } catch (error) {
      return { success: false, error: "An unexpected error occurred" }
    }
  }

  const register = async (data: RegisterData) => {
    try {
      const response = await apiClient.post<AuthResponse>("/auth/register.php", data)

      if (response.success && response.data) {
        apiClient.setToken(response.data.token)
        setUser(response.data.user)
        return { success: true }
      } else {
        return { success: false, error: response.error || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "An unexpected error occurred" }
    }
  }

  const logout = () => {
    apiClient.setToken(null)
    setUser(null)
  }

  const hasPermission = (permission: string): boolean => {
    if (!user) return false
    if (user.role === "super_admin") return true
    return user.permissions?.includes(permission) || false
  }

  const isAdmin = (): boolean => {
    if (!user) return false
    return ["super_admin", "admin", "product_manager", "order_manager", "support_admin"].includes(user.role)
  }

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
    hasPermission,
    isAdmin,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
