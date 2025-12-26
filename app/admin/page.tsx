"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownRight, DollarSign, Users, ShoppingBag, Activity, Plus } from "lucide-react"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import apiClient from "@/lib/api-client"
import type { DashboardStats } from "@/lib/types"
import Link from "next/link"
import { Loader2 } from "lucide-react"

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.get<DashboardStats>("/admin/analytics/stats.php")
        if (response.success && response.data) {
          setStats(response.data)
        }
      } catch (error) {
        console.error("[v0] Dashboard stats fetch error:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    {
      title: "Total Revenue",
      value: `$${stats?.total_revenue?.toFixed(2) || "0.00"}`,
      description: `${stats?.revenue_trend || 0}% from last month`,
      icon: DollarSign,
      trend: (stats?.revenue_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Active Users",
      value: `+${stats?.active_users || 0}`,
      description: `${stats?.users_trend || 0}% from last month`,
      icon: Users,
      trend: (stats?.users_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Orders",
      value: `+${stats?.total_orders || 0}`,
      description: `${stats?.orders_trend || 0}% from last month`,
      icon: ShoppingBag,
      trend: (stats?.orders_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Pending Orders",
      value: `${stats?.pending_orders || 0}`,
      description: "Awaiting processing",
      icon: Activity,
      trend: "neutral",
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <ProtectedAdminRoute>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <div className="flex items-center gap-2">
            <Link href="/admin/analytics">
              <Button variant="outline" size="sm">
                View Analytics
              </Button>
            </Link>
            <Link href="/admin/products/create">
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Button>
            </Link>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  {stat.trend === "up" && (
                    <>
                      <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                      <span className="text-emerald-500">{stat.description}</span>
                    </>
                  )}
                  {stat.trend === "down" && (
                    <>
                      <ArrowDownRight className="h-3 w-3 text-rose-500" />
                      <span className="text-rose-500">{stat.description}</span>
                    </>
                  )}
                  {stat.trend === "neutral" && <span>{stat.description}</span>}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Access Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Status</CardTitle>
              <CardDescription>Platform health overview</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">Total Products</span>
                <span className="text-lg font-bold">{stats?.total_products || 0}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">Blocked Users</span>
                <span className="text-lg font-bold text-rose-500">{stats?.blocked_users || 0}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium">Open Support Tickets</span>
                <span className="text-lg font-bold text-amber-500">{stats?.open_tickets || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
              <CardDescription>Common admin tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/admin/users">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Users className="mr-2 h-4 w-4" /> Manage Users
                </Button>
              </Link>
              <Link href="/admin/products">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <ShoppingBag className="mr-2 h-4 w-4" /> Manage Products
                </Button>
              </Link>
              <Link href="/admin/support">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Activity className="mr-2 h-4 w-4" /> Support Tickets
                </Button>
              </Link>
              <Link href="/admin/messages">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <DollarSign className="mr-2 h-4 w-4" /> Send Messages
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedAdminRoute>
  )
}
