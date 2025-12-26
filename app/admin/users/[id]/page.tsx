"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, ArrowLeft, Mail } from "lucide-react"
import { AdminRoleBadge } from "@/components/admin-role-badge"
import apiClient from "@/lib/api-client"
import type { UserForManagement } from "@/lib/types"
import Link from "next/link"

export default function UserDetailPage() {
  const params = useParams()
  const userId = params.id as string
  const [user, setUser] = useState<UserForManagement | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true)
      try {
        const response = await apiClient.get<UserForManagement>(`/admin/users/detail.php`, {
          id: userId,
        })
        if (response.success && response.data) {
          setUser(response.data)
        }
      } catch (error) {
        console.error("[v0] User detail fetch error:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">User not found</p>
      </div>
    )
  }

  return (
    <ProtectedAdminRoute requiredPermission="manage_users">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/users">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
            <p className="text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Role</span>
                <AdminRoleBadge role={user.role} />
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant={user.is_blocked ? "destructive" : "outline"}>
                  {user.is_blocked ? "Blocked" : "Active"}
                </Badge>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Member Since</span>
                <span className="text-sm font-medium">{new Date(user.created_at).toLocaleDateString()}</span>
              </div>
              {user.is_blocked && user.block_reason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                  <p className="text-sm font-medium text-rose-900">Block Reason</p>
                  <p className="text-sm text-rose-700">{user.block_reason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Purchase Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Total Orders</span>
                <span className="text-2xl font-bold">{user.total_orders || 0}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Total Spent</span>
                <span className="text-2xl font-bold">${(user.total_spent || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Order</span>
                <span className="text-sm font-medium">
                  {user.last_order_date ? new Date(user.last_order_date).toLocaleDateString() : "Never"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button>
              <Mail className="mr-2 h-4 w-4" />
              Send Message
            </Button>
            <Button variant="outline">View Orders</Button>
            <Button variant="outline">Download User Data</Button>
          </CardContent>
        </Card>
      </div>
    </ProtectedAdminRoute>
  )
}
