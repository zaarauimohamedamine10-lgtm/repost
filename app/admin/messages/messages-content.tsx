"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProtectedAdminRoute } from "@/components/protected-admin-route"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Send, Loader2, Plus, MessageCircle } from "lucide-react"
import apiClient from "@/lib/api-client"
import type { Message } from "@/lib/types"
import { toast } from "sonner"

export default function MessagesContent() {
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [replyText, setReplyText] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [newMessageOpen, setNewMessageOpen] = useState(false)
  const [newMessageData, setNewMessageData] = useState({
    recipient_id: "",
    subject: "",
    content: "",
  })

  useEffect(() => {
    fetchMessages()
  }, [])

  const fetchMessages = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get<Message[]>("/admin/messages/list.php", {
        search: searchTerm,
      })
      if (response.success && response.data) {
        setMessages(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error("[v0] Messages fetch error:", error)
      toast.error("Failed to load messages")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendReply = async () => {
    if (!replyText.trim() || !selectedMessage) return

    setIsSending(true)
    try {
      const response = await apiClient.post("/admin/messages/send.php", {
        recipient_id: selectedMessage.sender_id,
        subject: `Re: ${selectedMessage.subject}`,
        content: replyText,
      })

      if (response.success) {
        toast.success("Reply sent successfully")
        setReplyText("")
        fetchMessages()
      } else {
        toast.error("Failed to send reply")
      }
    } catch (error) {
      console.error("[v0] Send reply error:", error)
      toast.error("An error occurred")
    } finally {
      setIsSending(false)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessageData.recipient_id || !newMessageData.subject || !newMessageData.content) {
      toast.error("Please fill in all fields")
      return
    }

    setIsSending(true)
    try {
      const response = await apiClient.post("/admin/messages/send.php", {
        recipient_id: Number.parseInt(newMessageData.recipient_id),
        subject: newMessageData.subject,
        content: newMessageData.content,
      })

      if (response.success) {
        toast.success("Message sent successfully")
        setNewMessageOpen(false)
        setNewMessageData({
          recipient_id: "",
          subject: "",
          content: "",
        })
        fetchMessages()
      } else {
        toast.error("Failed to send message")
      }
    } catch (error) {
      console.error("[v0] Send message error:", error)
      toast.error("An error occurred")
    } finally {
      setIsSending(false)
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
            <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
            <p className="text-muted-foreground">Send and receive messages to users and support requests.</p>
          </div>
          <Button onClick={() => setNewMessageOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> New Message
          </Button>
        </div>

        <div className="grid flex-1 gap-6 lg:grid-cols-3">
          {/* Message List */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search messages..."
                  className="pl-8 h-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[calc(100vh-20rem)]">
                <div className="space-y-1 pr-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">No messages yet</p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <button
                        key={msg.id}
                        onClick={() => setSelectedMessage(msg)}
                        className={`w-full flex flex-col gap-1 border-b p-3 hover:bg-muted/50 text-left transition-colors rounded-lg mb-2 ${
                          selectedMessage?.id === msg.id ? "bg-muted" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono text-muted-foreground">ID: {msg.id}</span>
                          <Badge variant={msg.is_read ? "secondary" : "default"} className="text-[10px] h-5">
                            {msg.is_read ? "Read" : "Unread"}
                          </Badge>
                        </div>
                        <p className="font-semibold text-sm line-clamp-1">{msg.subject}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{msg.sender_name}</p>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Message Detail */}
          <Card className="lg:col-span-2 flex flex-col">
            {selectedMessage ? (
              <>
                <CardHeader className="border-b pb-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{selectedMessage.subject}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">From: {selectedMessage.sender_name}</p>
                      </div>
                      <Badge variant="outline">{new Date(selectedMessage.created_at).toLocaleDateString()}</Badge>
                    </div>
                  </div>
                </CardHeader>

                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4 pr-4">
                    <div className="rounded-lg bg-muted p-4 space-y-2">
                      <p className="text-sm font-medium">{selectedMessage.sender_name}</p>
                      <p className="text-sm">{selectedMessage.content}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(selectedMessage.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </ScrollArea>

                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Type your reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={3}
                      className="flex-1"
                    />
                    <Button onClick={handleSendReply} disabled={isSending} size="icon" className="h-10">
                      {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Select a message to view details</p>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* New Message Dialog */}
        <Dialog open={newMessageOpen} onOpenChange={setNewMessageOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Send New Message</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Recipient ID</label>
                <Input
                  placeholder="Enter user ID"
                  value={newMessageData.recipient_id}
                  onChange={(e) => setNewMessageData({ ...newMessageData, recipient_id: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Subject</label>
                <Input
                  placeholder="Enter subject"
                  value={newMessageData.subject}
                  onChange={(e) => setNewMessageData({ ...newMessageData, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Message</label>
                <Textarea
                  placeholder="Enter your message"
                  value={newMessageData.content}
                  onChange={(e) => setNewMessageData({ ...newMessageData, content: e.target.value })}
                  rows={4}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setNewMessageOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSendMessage} disabled={isSending}>
                  {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Send
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ProtectedAdminRoute>
  )
}
