"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Search, Lock, Unlock, Mail, MoreVertical } from "lucide-react"
import apiClient from "@/lib/api-client"
import type { UserForManagement } from "@/lib/types"
import { AdminRoleBadge } from "@/components/admin-role-badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "sonner"

export default function UsersContent() {
  const [users, setUsers] = useState<UserForManagement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState<UserForManagement | null>(null)
  const [blockDialogOpen, setBlockDialogOpen] = useState(false)
  const [blockReason, setBlockReason] = useState("")
  const [blockType, setBlockType] = useState<"can_purchase" | "can_login" | "all">("all")

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<UserForManagement[]>("/admin/users/list.php", {
        search: searchTerm,
      })
      if (response.success && response.data) {
        setUsers(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error("[v0] Users fetch error:", error)
      toast.error("Failed to fetch users")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBlockUser = async () => {
    if (!selectedUser) return

    try {
      const response = await apiClient.post("/admin/users/block.php", {
        user_id: selectedUser.id,
        reason: blockReason,
        block_type: blockType,
      })

      if (response.success) {
        toast.success("User blocked successfully")
        setBlockDialogOpen(false)
        setBlockReason("")
        setBlockType("all")
        fetchUsers()
      } else {
        toast.error("Failed to block user")
      }
    } catch (error) {
      console.error("[v0] Block user error:", error)
      toast.error("An error occurred")
    }
  }

  const handleUnblockUser = async (user: UserForManagement) => {
    try {
      const response = await apiClient.post("/admin/users/unblock.php", {
        user_id: user.id,
      })

      if (response.success) {
        toast.success("User unblocked successfully")
        fetchUsers()
      } else {
        toast.error("Failed to unblock user")
      }
    } catch (error) {
      console.error("[v0] Unblock user error:", error)
      toast.error("An error occurred")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <ProtectedAdminRoute requiredPermission="manage_users">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage user accounts, roles, and access controls.</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter((u) => !u.is_blocked).length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Blocked Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-rose-500">{users.filter((u) => u.is_blocked).length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${users.reduce((sum, u) => sum + (u.total_spent || 0), 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  fetchUsers()
                }}
                className="relative flex-1 md:max-w-sm"
              >
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </form>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Spent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No users found
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                        <TableCell>
                          <AdminRoleBadge role={user.role} />
                        </TableCell>
                        <TableCell>{user.total_orders || 0}</TableCell>
                        <TableCell>${(user.total_spent || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={user.is_blocked ? "destructive" : "outline"}>
                            {user.is_blocked ? "Blocked" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => (window.location.href = `/admin/users/${user.id}`)}>
                                View Details
                              </DropdownMenuItem>
                              {!user.is_blocked ? (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedUser(user)
                                    setBlockDialogOpen(true)
                                  }}
                                  className="text-rose-600"
                                >
                                  <Lock className="mr-2 h-4 w-4" />
                                  Block User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUnblockUser(user)} className="text-emerald-600">
                                  <Unlock className="mr-2 h-4 w-4" />
                                  Unblock User
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem>
                                <Mail className="mr-2 h-4 w-4" />
                                Send Message
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Block User Dialog */}
        <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Block User</DialogTitle>
              <DialogDescription>
                {selectedUser?.name ? `Block user: ${selectedUser.name}` : "Block this user account"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Block Type</label>
                <Select value={blockType} onValueChange={(value: any) => setBlockType(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select block type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="can_purchase">Prevent purchases only</SelectItem>
                    <SelectItem value="can_login">Prevent login only</SelectItem>
                    <SelectItem value="all">Block all access</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="reason" className="text-sm font-medium mb-2 block">
                  Reason
                </label>
                <Input
                  id="reason"
                  placeholder="Reason for blocking..."
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setBlockDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleBlockUser}>
                  Block User
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedAdminRoute>
  )
}
