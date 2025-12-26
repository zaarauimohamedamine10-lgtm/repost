// User and Authentication Types
export interface User {
  id: number
  name: string
  email: string
  role: "super_admin" | "boss" | "admin" | "support" | "customer"
  avatar_url?: string
  is_blocked?: boolean
  permissions?: string[]
  created_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

// Product Types
export interface Product {
  id: number
  sku: string
  title: string
  description?: string
  base_price: number
  category_name?: string
  image?: string
  is_active: boolean
  stock_quantity?: number
  created_at?: string
  updated_at?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  per_page: number
}

// Admin-specific Types
export interface AdminUser extends User {
  role: "super_admin" | "boss" | "admin" | "support"
  last_login?: string
  permissions: string[]
}

export interface UserForManagement extends User {
  total_orders: number
  total_spent: number
  last_order_date?: string
  is_blocked: boolean
  block_reason?: string
}

export interface Message {
  id: number
  sender_id: number
  recipient_id: number
  sender_name: string
  recipient_name: string
  subject: string
  content: string
  is_read: boolean
  created_at: string
  updated_at: string
}

export interface Ticket {
  id: number
  user_id: number
  user_name: string
  user_email: string
  subject: string
  description: string
  status: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high"
  assigned_to?: number
  assigned_to_name?: string
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  total_revenue: number
  total_users: number
  active_users: number
  total_orders: number
  pending_orders: number
  total_products: number
  blocked_users: number
  open_tickets: number
  revenue_trend: number
  orders_trend: number
  users_trend: number
}

export interface SalesData {
  date: string
  revenue: number
  orders: number
  users: number
}
