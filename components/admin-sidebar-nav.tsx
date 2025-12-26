"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  MessageSquare,
  BarChart3,
  Settings,
  Lock,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { hasPermission } from "@/lib/admin-auth"

export function AdminSidebarNav() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      permission: null,
    },
    {
      label: "Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      permission: "view_analytics",
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: Users,
      permission: "manage_users",
    },
    {
      label: "Products",
      href: "/admin/products",
      icon: Package,
      permission: "manage_products",
    },
    {
      label: "Orders",
      href: "/admin/orders",
      icon: ShoppingCart,
      permission: "manage_orders",
    },
    {
      label: "Messages",
      href: "/admin/messages",
      icon: MessageSquare,
      permission: "manage_messages",
    },
    {
      label: "Support",
      href: "/admin/support",
      icon: Lock,
      permission: "manage_messages",
    },
    {
      label: "Settings",
      href: "/admin/settings",
      icon: Settings,
      permission: null,
    },
  ]

  const filteredItems = navItems.filter((item) => {
    if (!item.permission) return true
    return hasPermission(user, item.permission)
  })

  return (
    <nav className="space-y-2">
      {filteredItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        )
      })}

      <div className="pt-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start text-muted-foreground hover:text-foreground"
          onClick={logout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Logout
        </Button>
      </div>
    </nav>
  )
}
