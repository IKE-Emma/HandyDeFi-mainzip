import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Send, MessageSquare, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";

type Message = {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  encryptedContent: string;
  conversationId: string;
  isRead: boolean;
  createdAt: string;
};

type Conversation = {
  conversationId: string;
  lastMessage: Message;
  otherUserId: string;
};

export default function Chat() {
  const { toast } = useToast();
  const [location] = useLocation();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otherUserName, setOtherUserName] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Mock current user ID - in real app, this would come from auth
  const currentUserId = "user-123";

  // Get the user to chat with from URL params
  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1]);
    const withUser = params.get("with");
    if (withUser) {
      const conversationId = [currentUserId, withUser].sort().join("-");
      setSelectedConversation(conversationId);
      setOtherUserName(withUser);
    }
  }, [location]);

  // Fetch conversations on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch messages when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
      markAsRead(selectedConversation);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      const response = await fetch(`/api/conversations/${currentUserId}`);
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      });
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const markAsRead = async (conversationId: string) => {
    try {
      await fetch(`/api/conversations/${conversationId}/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUserId }),
      });
    } catch (error) {
      console.error("Failed to mark as read");
    }
  };

  const handleStartConversation = async () => {
    if (!recipientId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a recipient ID",
        variant: "destructive",
      });
      return;
    }

    const conversationId = [currentUserId, recipientId].sort().join("-");
    
    setSelectedConversation(conversationId);
    setOtherUserName(recipientId);
    setRecipientId("");
    setIsDialogOpen(false);
    
    toast({
      title: "Conversation Started",
      description: `Chat opened with ${recipientId}`,
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUserId,
          recipientId: otherUserName,
          content: newMessage,
          encryptedContent: newMessage, // In production, actually encrypt this
          conversationId: selectedConversation,
        }),
      });

      if (response.ok) {
        const message = await response.json();
        setMessages([...messages, message]);
        setNewMessage("");
        fetchConversations();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-8">Messages</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <Card className="md:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Conversations
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="icon" variant="ghost" data-testid="button-new-conversation">
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Start a New Conversation</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipient">Recipient User ID</Label>
                    <Input
                      id="recipient"
                      placeholder="Enter user ID (e.g., user-456)"
                      value={recipientId}
                      onChange={(e) => setRecipientId(e.target.value)}
                      data-testid="input-recipient-id"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleStartConversation();
                        }
                      }}
                    />
                  </div>
                  <Button 
                    onClick={handleStartConversation}
                    className="w-full"
                    data-testid="button-start-chat"
                  >
                    Start Chat
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[520px]">
              {conversations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground space-y-4">
                  <p className="text-sm">No conversations yet</p>
                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full" data-testid="button-new-conversation-empty">
                        <Plus className="h-4 w-4 mr-2" />
                        Start a Conversation
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Start a New Conversation</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="recipient">Recipient User ID</Label>
                          <Input
                            id="recipient"
                            placeholder="Enter user ID (e.g., user-456)"
                            value={recipientId}
                            onChange={(e) => setRecipientId(e.target.value)}
                            data-testid="input-recipient-id"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleStartConversation();
                              }
                            }}
                          />
                        </div>
                        <Button 
                          onClick={handleStartConversation}
                          className="w-full"
                          data-testid="button-start-chat"
                        >
                          Start Chat
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ) : (
                <div className="space-y-2 p-4">
                  {conversations.map((conv) => (
                    <button
                      key={conv.conversationId}
                      onClick={() => {
                        setSelectedConversation(conv.conversationId);
                        setOtherUserName(conv.otherUserId);
                      }}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedConversation === conv.conversationId
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                      data-testid={`conversation-${conv.conversationId}`}
                    >
                      <div className="font-medium text-sm truncate">
                        {conv.otherUserId}
                      </div>
                      <div className="text-xs text-muted-foreground truncate">
                        {conv.lastMessage.content}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Messages Chat */}
        <Card className="md:col-span-2">
          {selectedConversation ? (
            <>
              <CardHeader className="border-b">
                <CardTitle>{otherUserName}</CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex flex-col h-[520px] bg-gradient-to-b from-background to-muted/20">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.length === 0 && (
                      <div className="flex items-center justify-center h-40 text-muted-foreground">
                        <p className="text-center">No messages yet. Start the conversation!</p>
                      </div>
                    )}
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.senderId === currentUserId ? "justify-end" : "justify-start"
                        }`}
                        data-testid={`message-${msg.id}`}
                      >
                        <div
                          className={`max-w-xs rounded-lg px-4 py-2 shadow-sm ${
                            msg.senderId === currentUserId
                              ? "bg-primary text-primary-foreground"
                              : "bg-white border border-muted"
                          }`}
                        >
                          <p className="text-sm">{msg.content}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(msg.createdAt).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <form
                  onSubmit={handleSendMessage}
                  className="border-t bg-white p-4 flex gap-2 rounded-b-lg"
                >
                  <Input
                    placeholder="Type your message here..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={isLoading}
                    data-testid="input-message"
                    className="flex-1 border-primary/30 focus:border-primary"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!newMessage.trim() || isLoading}
                    data-testid="button-send-message"
                    className="bg-primary hover:bg-primary/90"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center h-[520px] gap-4 bg-muted/10">
              <MessageSquare className="h-12 w-12 text-muted-foreground/50" />
              <div className="text-center">
                <p className="text-lg font-semibold text-muted-foreground mb-2">No conversation selected</p>
                <p className="text-sm text-muted-foreground">Select a conversation from the left to start messaging</p>
              </div>
              <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground text-center">💡 <span className="text-primary font-medium">Tip:</span> Click on a conversation or create a new one with the + button!</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
