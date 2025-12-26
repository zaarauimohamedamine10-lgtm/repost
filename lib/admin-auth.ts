// Role-based access control utilities
import type { User } from "./types"
import { ROLE_PERMISSIONS } from "./admin-types"

export function canAccessAdmin(user: User | null): boolean {
  if (!user) return false
  return ["super_admin", "boss", "admin", "support"].includes(user.role)
}

export function hasPermission(user: User | null, permission: string): boolean {
  if (!user) return false

  const userRole = user.role as keyof typeof ROLE_PERMISSIONS
  const permissions = ROLE_PERMISSIONS[userRole] || []

  return permissions.includes(permission) || permissions.includes("manage_all")
}

export function canManageUser(adminUser: User | null, targetUser: User): boolean {
  if (!adminUser) return false

  // Super admin can manage everyone
  if (adminUser.role === "super_admin") return true

  // Boss can manage admins and users
  if (adminUser.role === "boss") {
    return targetUser.role !== "super_admin"
  }

  // Admin can only manage customers
  if (adminUser.role === "admin") {
    return targetUser.role === "customer"
  }

  return false
}

export function canEditProduct(user: User | null): boolean {
  return hasPermission(user, "manage_products")
}

export function canViewAnalytics(user: User | null): boolean {
  return hasPermission(user, "view_analytics")
}

export function canManageUsers(user: User | null): boolean {
  return hasPermission(user, "manage_users")
}

export function canManageMessages(user: User | null): boolean {
  return hasPermission(user, "manage_messages")
}

export function canViewUserInfo(user: User | null): boolean {
  return hasPermission(user, "manage_users") || hasPermission(user, "view_users")
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: "Super Admin",
    boss: "Boss",
    admin: "Admin",
    support: "Support Staff",
    customer: "Customer",
  }
  return labels[role] || role
}
