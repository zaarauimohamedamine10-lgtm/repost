// Admin-specific utility types
export type UserRole = "super_admin" | "boss" | "admin" | "support" | "customer"

export type UserBlockOption = "can_purchase" | "can_login" | "all"

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed"

export type TicketPriority = "low" | "medium" | "high"

export interface RolePermissions {
  super_admin: string[]
  boss: string[]
  admin: string[]
  support: string[]
}

export const ROLE_PERMISSIONS: RolePermissions = {
  super_admin: [
    "manage_all",
    "view_analytics",
    "manage_users",
    "manage_admins",
    "manage_products",
    "manage_orders",
    "manage_messages",
  ],
  boss: [
    "manage_all",
    "view_analytics",
    "manage_users",
    "manage_admins",
    "manage_products",
    "manage_orders",
    "manage_messages",
  ],
  admin: ["manage_products", "manage_orders", "view_analytics", "manage_messages"],
  support: ["view_users", "manage_messages", "manage_tickets"],
}
