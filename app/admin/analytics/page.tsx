"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { ChartContainer } from "@/components/ui/chart"
import { ArrowUpRight, ArrowDownRight, TrendingUp, Users, ShoppingCart, DollarSign } from "lucide-react"
import { Loader2 } from "lucide-react"
import apiClient from "@/lib/api-client"
import type { DashboardStats, SalesData } from "@/lib/types"

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true)
      try {
        // Fetch dashboard stats
        const statsResponse = await apiClient.get<DashboardStats>("/admin/analytics/stats.php")
        if (statsResponse.success && statsResponse.data) {
          setStats(statsResponse.data)
        }

        // Fetch sales data
        const salesResponse = await apiClient.get<SalesData[]>("/admin/analytics/sales.php", {
          days: 30,
        })
        if (salesResponse.success && salesResponse.data) {
          setSalesData(Array.isArray(salesResponse.data) ? salesResponse.data : [])
        }
      } catch (error) {
        console.error("[v0] Analytics fetch error:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const statCards = [
    {
      title: "Total Revenue",
      value: `$${stats?.total_revenue?.toFixed(2) || "0.00"}`,
      description: `${stats?.revenue_trend || 0}% from last month`,
      icon: DollarSign,
      trend: (stats?.revenue_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Total Users",
      value: `${stats?.total_users || 0}`,
      description: `${stats?.users_trend || 0}% growth`,
      icon: Users,
      trend: (stats?.users_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Total Orders",
      value: `${stats?.total_orders || 0}`,
      description: `${stats?.orders_trend || 0}% from last month`,
      icon: ShoppingCart,
      trend: (stats?.orders_trend || 0) >= 0 ? "up" : "down",
    },
    {
      title: "Pending Orders",
      value: `${stats?.pending_orders || 0}`,
      description: "Awaiting processing",
      icon: TrendingUp,
      trend: "neutral",
    },
  ]

  const pieData = [
    { name: "Completed", value: (stats?.total_orders || 0) - (stats?.pending_orders || 0) },
    { name: "Pending", value: stats?.pending_orders || 0 },
  ]

  const COLORS = ["hsl(var(--primary))", "hsl(var(--muted))"]

  return (
    <ProtectedAdminRoute requiredPermission="view_analytics">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Track your platform's performance and metrics.</p>
        </div>

        {/* Key Metrics */}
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
                  {stat.trend === "up" && <ArrowUpRight className="h-3 w-3 text-emerald-500" />}
                  {stat.trend === "down" && <ArrowDownRight className="h-3 w-3 text-rose-500" />}
                  <span className={stat.trend === "up" ? "text-emerald-500" : "text-rose-500"}>{stat.description}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Revenue & Orders</CardTitle>
              <CardDescription>30-day performance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  revenue: {
                    label: "Revenue",
                    color: "hsl(var(--primary))",
                  },
                  orders: {
                    label: "Orders",
                    color: "hsl(var(--secondary))",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip />
                    <Legend />
                    <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="var(--color-revenue)" />
                    <Line yAxisId="right" type="monotone" dataKey="orders" stroke="var(--color-orders)" />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Order Status</CardTitle>
              <CardDescription>Completion breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Total Products</span>
                <span className="font-semibold">{stats?.total_products || 0}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Active Users</span>
                <span className="font-semibold">{stats?.active_users || 0}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b">
                <span className="text-sm text-muted-foreground">Blocked Users</span>
                <span className="font-semibold text-rose-500">{stats?.blocked_users || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Open Support Tickets</span>
                <span className="font-semibold text-amber-500">{stats?.open_tickets || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Recent activity and notifications:</p>
              <div className="space-y-2">
                <div className="text-sm p-2 bg-muted rounded-lg">
                  <p className="font-medium">5 new orders</p>
                  <p className="text-xs text-muted-foreground">in the last 2 hours</p>
                </div>
                <div className="text-sm p-2 bg-muted rounded-lg">
                  <p className="font-medium">2 support tickets</p>
                  <p className="text-xs text-muted-foreground">requiring attention</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedAdminRoute>
  )
}
