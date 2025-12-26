"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { canAccessAdmin, hasPermission } from "@/lib/admin-auth"
import { redirect } from "next/navigation"
import { Loader2 } from "lucide-react"

interface ProtectedAdminRouteProps {
  children: React.ReactNode
  requiredPermission?: string
}

export function ProtectedAdminRoute({ children, requiredPermission }: ProtectedAdminRouteProps) {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!canAccessAdmin(user)) {
    redirect("/login")
  }

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to access this page.</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
