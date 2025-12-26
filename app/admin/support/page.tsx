"use client"

import { useEffect, useState } from "react"
import { Search, MessageSquare, Send, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import apiClient from "@/lib/api-client"
import type { Ticket } from "@/lib/types"
import { toast } from "sonner"

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "open" | "in_progress" | "resolved" | "closed">("all")
  const [replyText, setReplyText] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [newStatus, setNewStatus] = useState("")

  useEffect(() => {
    fetchTickets()
  }, [filterStatus])

  const fetchTickets = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Ticket[]>("/admin/support/tickets.php", {
        search: searchTerm,
        status: filterStatus === "all" ? undefined : filterStatus,
      })
      if (response.success && response.data) {
        setTickets(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error("[v0] Tickets fetch error:", error)
      toast.error("Failed to load support tickets")
    } finally {
      setIsLoading(false)
    }
  }

  const handleReply = async () => {
    if (!replyText.trim() || !selectedTicket) return

    setIsSending(true)
    try {
      const response = await apiClient.post("/admin/support/reply.php", {
        ticket_id: selectedTicket.id,
        content: replyText,
      })

      if (response.success) {
        toast.success("Reply sent successfully")
        setReplyText("")
        fetchTickets()
      } else {
        toast.error("Failed to send reply")
      }
    } catch (error) {
      console.error("[v0] Reply error:", error)
      toast.error("An error occurred")
    } finally {
      setIsSending(false)
    }
  }

  const handleStatusChange = async () => {
    if (!selectedTicket || !newStatus) return

    try {
      const response = await apiClient.post("/admin/support/update-status.php", {
        ticket_id: selectedTicket.id,
        status: newStatus,
      })

      if (response.success) {
        toast.success("Status updated successfully")
        setStatusDialogOpen(false)
        setNewStatus("")
        fetchTickets()
      } else {
        toast.error("Failed to update status")
      }
    } catch (error) {
      console.error("[v0] Status update error:", error)
      toast.error("An error occurred")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "destructive"
      case "in_progress":
        return "default"
      case "resolved":
        return "secondary"
      case "closed":
        return "outline"
      default:
        return "secondary"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      case "low":
        return "secondary"
      default:
        return "secondary"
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
    <ProtectedAdminRoute requiredPermission="manage_messages">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Support Tickets</h1>
            <p className="text-muted-foreground">Manage customer support requests and issues.</p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tickets.filter((t) => t.status === "open").length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tickets.filter((t) => t.status === "in_progress").length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-emerald-500">
                {tickets.filter((t) => t.status === "resolved").length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tickets.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid flex-1 gap-6 lg:grid-cols-3">
          {/* Ticket List */}
          <Card className="lg:col-span-1">
            <CardHeader className="px-4 py-3 border-b">
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tickets..."
                    className="pl-8 h-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tickets</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[calc(100vh-22rem)]">
                <div className="p-4 space-y-2">
                  {tickets.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No tickets found</p>
                    </div>
                  ) : (
                    tickets.map((ticket) => (
                      <button
                        key={ticket.id}
                        onClick={() => setSelectedTicket(ticket)}
                        className={`w-full flex flex-col gap-2 border rounded-lg p-3 hover:bg-muted text-left transition-colors ${
                          selectedTicket?.id === ticket.id ? "bg-muted border-primary" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-mono text-muted-foreground">#{ticket.id}</span>
                          <div className="flex gap-1">
                            <Badge variant={getPriorityColor(ticket.priority)} className="text-[10px] h-5">
                              {ticket.priority}
                            </Badge>
                            <Badge variant={getStatusColor(ticket.status)} className="text-[10px] h-5">
                              {ticket.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="font-semibold text-sm line-clamp-1">{ticket.subject}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{ticket.user_name}</p>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Ticket Detail */}
          <Card className="lg:col-span-2 flex flex-col">
            {selectedTicket ? (
              <>
                <CardHeader className="border-b pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={getPriorityColor(selectedTicket.priority)}>
                          {selectedTicket.priority} Priority
                        </Badge>
                        <Badge variant={getStatusColor(selectedTicket.status)}>{selectedTicket.status}</Badge>
                      </div>
                      <CardTitle className="text-lg">{selectedTicket.subject}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        From: {selectedTicket.user_name} ({selectedTicket.user_email})
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setNewStatus(selectedTicket.status)
                        setStatusDialogOpen(true)
                      }}
                    >
                      Change Status
                    </Button>
                  </div>
                </CardHeader>

                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4 pr-4">
                    <div className="rounded-lg bg-muted p-4">
                      <p className="text-sm font-medium mb-2">{selectedTicket.user_name}</p>
                      <p className="text-sm whitespace-pre-wrap">{selectedTicket.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(selectedTicket.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </ScrollArea>

                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type your response..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleReply} disabled={isSending} size="icon">
                      {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Select a ticket to view details</p>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Status Change Dialog */}
        <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Ticket Status</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Select value={newStatus} onValueChange={setNewStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select new status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setStatusDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleStatusChange}>Update Status</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedAdminRoute>
  )
}
