import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Send, Search } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Message } from "@shared/schema";

interface Conversation {
  id: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  lastMessage?: string;
  unreadCount?: number;
}

export function MessagesPage() {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");

  // Fetch all sessions to get conversations
  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<any[]>({
    queryKey: [`/api/sessions?userId=${user?.id}`],
    enabled: !!user,
  });

  // Fetch messages for selected conversation
  const { data: messages = [], isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: selectedConversation ? ["/api/messages/session", selectedConversation] : [],
    enabled: !!selectedConversation,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/messages", {
        senderId: user?.id,
        receiverId: selectedConversation,
        sessionId: selectedConversation,
        content,
      });
      return response.json();
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({
        queryKey: ["/api/messages/session", selectedConversation],
      });
    },
  });

  // Get unique conversations from sessions
  const conversations: Conversation[] = (sessions as any[])
    .map((session: any) => ({
      id: session.tutorId || session.studentId,
      firstName: session.tutor?.firstName || session.student?.firstName || "User",
      lastName: session.tutor?.lastName || session.student?.lastName || "",
      profileImage: session.tutor?.profileImage || session.student?.profileImage,
    }))
    .filter((conv: Conversation, idx: number, arr: Conversation[]) => arr.findIndex((c: Conversation) => c.id === conv.id) === idx);

  const filteredConversations = conversations.filter(
    (conv) =>
      !searchQuery ||
      `${conv.firstName} ${conv.lastName}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedUser = conversations.find((c) => c.id === selectedConversation);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageText.trim() && selectedConversation) {
      sendMessageMutation.mutate(messageText);
    }
  };

  if (!user) {
    return (
      <div className="flex h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground">Please log in to view messages</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        {/* Conversations Sidebar */}
        <div className="w-80 border-r border-border flex flex-col">
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-0 bg-transparent p-0 focus-visible:ring-0"
                data-testid="input-search-messages"
              />
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="space-y-2 p-4">
              {sessionsLoading ? (
                <>
                  <Skeleton className="h-20 rounded-lg" />
                  <Skeleton className="h-20 rounded-lg" />
                  <Skeleton className="h-20 rounded-lg" />
                </>
              ) : filteredConversations.length > 0 ? (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedConversation === conv.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                    data-testid={`button-conversation-${conv.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={conv.profileImage} />
                        <AvatarFallback>
                          {conv.firstName[0]}
                          {conv.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {conv.firstName} {conv.lastName}
                        </p>
                        {conv.unreadCount && (
                          <Badge variant="secondary" className="text-xs">
                            {conv.unreadCount} new
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No conversations yet</p>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Messages Area */}
        <div className="flex-1 flex flex-col">
          {selectedConversation && selectedUser ? (
            <>
              {/* Message Header */}
              <div className="border-b border-border p-4 flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={selectedUser.profileImage} />
                  <AvatarFallback>
                    {selectedUser.firstName[0]}
                    {selectedUser.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium" data-testid="text-conversation-user">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">Active now</p>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messagesLoading ? (
                    <>
                      <Skeleton className="h-12 w-3/4" />
                      <Skeleton className="h-12 w-2/3 ml-auto" />
                      <Skeleton className="h-12 w-3/4" />
                    </>
                  ) : messages.length > 0 ? (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${
                          msg.senderId === user.id ? "flex-row-reverse" : ""
                        }`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {msg.senderId === user.id ? (user.firstName?.[0] || "U") : (selectedUser.firstName?.[0] || "U")}
                          </AvatarFallback>
                        </Avatar>
                        <div
                          className={`max-w-xs rounded-lg p-3 ${
                            msg.senderId === user.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                          data-testid={`message-${msg.id}`}
                        >
                          <p className="text-sm break-words">{msg.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.senderId === user.id
                                ? "text-primary-foreground/70"
                                : "text-muted-foreground"
                            }`}
                          >
                            {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString() : ""}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground">No messages yet. Start the conversation!</p>
                  )}
                </div>
              </ScrollArea>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="border-t border-border p-4 space-y-3"
              >
                <Textarea
                  placeholder="Type your message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="resize-none"
                  data-testid="textarea-message"
                  rows={3}
                />
                <Button
                  type="submit"
                  disabled={!messageText.trim() || sendMessageMutation.isPending}
                  className="w-full"
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {filteredConversations.length === 0
                    ? "No conversations yet. Book a session to start messaging!"
                    : "Select a conversation to start messaging"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
