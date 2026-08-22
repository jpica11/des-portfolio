import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Send, User, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import { apiRequest } from "@/lib/queryClient";

// Message types
interface ChatMessage {
  type: 'message';
  userId: number;
  username: string;
  text: string;
  timestamp: Date;
}

interface UserStatusMessage {
  type: 'status';
  userId: number;
  username: string;
  status: 'online' | 'offline';
  timestamp: Date;
}

type WSMessage = ChatMessage | UserStatusMessage;

const AdminChat = () => {
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [wsStatus, setWsStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Fetch current user
  const { data: user } = useQuery({
    queryKey: ['/api/user'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/user');
      if (!res.ok) {
        throw new Error('Not authenticated');
      }
      return res.json();
    },
  });
  
  // Fetch past chat messages
  const { data: chatHistory, isLoading } = useQuery({
    queryKey: ['/api/admin/chat/history'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/chat/history');
      if (!res.ok) {
        throw new Error('Failed to fetch chat history');
      }
      return res.json();
    },
    enabled: !!user,
  });
  
  // Initialize WebSocket connection
  useEffect(() => {
    if (!user) return;
    
    // Build the WebSocket URL from the current page location so it works
    // in both dev (port 3000) and production (same host as the page).
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host; // includes port when non-standard
    const wsUrl = `${protocol}//${host}/api/admin/chat?userId=${user.id}`;
    
    // Create WebSocket connection
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    
    // Store WebSocket connection in window object for logout access
    window.chatSocket = ws;
    
    // Connection opened
    ws.addEventListener("open", () => {
      setWsStatus('connected');
      toast({
        title: "Connected to chat",
        description: "You can now send and receive messages",
      });
    });
    
    // Listen for messages
    ws.addEventListener("message", (event) => {
      try {
        const message = JSON.parse(event.data) as WSMessage;
        
        // Check if this is a new message or a duplicate
        setMessages(prevMessages => {
          // For status messages, don't check if duplicate, always add
          if (message.type === 'status') {
            return [...prevMessages, message];
          }
          
          // For chat messages, make sure it's not a duplicate
          // Check if we already have this message (same userId, text, and timestamp)
          const isDuplicate = prevMessages.some(
            existingMsg => 
              existingMsg.type === 'message' &&
              message.type === 'message' &&
              existingMsg.userId === message.userId && 
              existingMsg.text === message.text &&
              new Date(existingMsg.timestamp).getTime() === new Date(message.timestamp).getTime()
          );
          
          return isDuplicate ? prevMessages : [...prevMessages, message];
        });
        
        // Update online users list
        if (message.type === 'status') {
          setOnlineUsers(prev => {
            if (message.status === 'online' && !prev.includes(message.userId)) {
              return [...prev, message.userId];
            } else if (message.status === 'offline') {
              return prev.filter(id => id !== message.userId);
            }
            return prev;
          });
        } else if (message.type === 'message') {
          // Make sure the message sender is added to online users if not already there
          setOnlineUsers(prev => {
            if (!prev.includes(message.userId)) {
              return [...prev, message.userId];
            }
            return prev;
          });
        }
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    });
    
    // Handle WebSocket errors
    ws.addEventListener("error", (error) => {
      console.error("WebSocket error:", error);
      setWsStatus('disconnected');
      toast({
        title: "Connection error",
        description: "Failed to connect to chat server",
        variant: "destructive",
      });
    });
    
    // Handle WebSocket close
    ws.addEventListener("close", () => {
      setWsStatus('disconnected');
      toast({
        title: "Disconnected",
        description: "Connection to chat server closed",
        variant: "destructive",
      });
      
      // Try to reconnect after a delay
      setTimeout(() => {
        if (document.visibilityState === 'visible') {
          setWsStatus('connecting');
          // The effect will run again and create a new connection
        }
      }, 3000);
    });
    
    // Cleanup function
    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
      
      // Remove the WebSocket reference from window object when component unmounts
      if (window.chatSocket === ws) {
        window.chatSocket = undefined;
      }
    };
  }, [user, toast]);
  
  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  
  // Load chat history when available
  useEffect(() => {
    if (chatHistory) {
      const historyMessages: ChatMessage[] = chatHistory.map((msg: {
        userId: number;
        username: string;
        text: string;
        timestamp: string;
      }) => ({
        type: 'message',
        userId: msg.userId,
        username: msg.username,
        text: msg.text,
        timestamp: new Date(msg.timestamp),
      }));
      
      // Replace messages completely with chat history, don't append
      setMessages(historyMessages);
      
      // If there are messages, check for online users
      if (historyMessages.length > 0) {
        // Create a Set to avoid duplicates
        const uniqueUserIds = new Set<number>();
        
        // Collect all unique user IDs from the messages
        historyMessages.forEach(msg => {
          uniqueUserIds.add(msg.userId);
        });
        
        // Update online users based on unique IDs
        setOnlineUsers(Array.from(uniqueUserIds));
      }
    }
  }, [chatHistory]);
  
  // Handle sending a message
  const sendMessage = () => {
    if (!messageText.trim() || wsStatus !== 'connected' || !wsRef.current) return;
    
    try {
      wsRef.current.send(JSON.stringify({ text: messageText }));
      setMessageText("");
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Error sending message",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };
  
  return (
    <AdminLayout title="Admin Chat">
      <Card className="h-[calc(100vh-12rem)]">
        <CardHeader>
          <CardTitle>Admin Discussion</CardTitle>
          <CardDescription>
            Chat with other administrators about site requirements and updates
          </CardDescription>
        </CardHeader>
        <CardContent className="flex h-[calc(100%-12rem)]">
          {/* Messages area */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto mb-4 p-4 border rounded-md bg-secondary/5">
              {isLoading ? (
                <div className="flex justify-center items-center h-full">
                  <p className="text-muted-foreground">Loading chat history...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex justify-center items-center h-full">
                  <div className="text-center">
                    <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No messages yet</p>
                    <p className="text-xs text-muted-foreground">Start the conversation!</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, index) => {
                    if (msg.type === 'message') {
                      const isOwnMessage = user && msg.userId === user.id;
                      
                      return (
                        <div 
                          key={index} 
                          className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                        >
                          <div 
                            className={`max-w-[70%] rounded-lg px-4 py-2 ${
                              isOwnMessage 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-secondary text-secondary-foreground'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <div className="flex items-center space-x-1">
                                <div className="bg-secondary/50 text-secondary-foreground rounded-full p-0.5">
                                  <User className="h-3 w-3" />
                                </div>
                                <span className="text-xs font-bold">{msg.username}</span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(msg.timestamp), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                            <div className="mt-1 text-right">
                              <span className="text-xs italic text-muted-foreground">
                                - {isOwnMessage ? 'You' : msg.username}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    } else if (msg.type === 'status') {
                      return (
                        <div key={index} className="flex justify-center">
                          <div className="text-xs text-muted-foreground bg-secondary/20 px-3 py-1 rounded-full">
                            {msg.username} is {msg.status}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
            
            {/* Message input */}
            <div className="flex space-x-2">
              <Input 
                value={messageText} 
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message..." 
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                disabled={wsStatus !== 'connected'}
              />
              <Button 
                onClick={sendMessage} 
                disabled={!messageText.trim() || wsStatus !== 'connected'}
              >
                <Send className="h-4 w-4 mr-2" /> Send
              </Button>
            </div>
          </div>
          
          {/* Online users sidebar */}
          <div className="w-60 ml-4 border-l pl-4 hidden md:block">
            <h3 className="font-medium mb-2">Online Users</h3>
            <Separator className="mb-4" />
            <div className="space-y-3">
              {onlineUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground">No users online</p>
              ) : (
                onlineUsers.map(userId => {
                  // Try to find any message from this user to get their username
                  const userMessage = messages.find(msg => msg.userId === userId);
                  const username = userMessage?.username || 'Unknown User';
                  
                  return (
                    <div key={userId} className="flex items-center space-x-2">
                      <div className="h-2 w-2 rounded-full bg-green-500" />
                      <div className="flex items-center text-sm">
                        <User className="h-4 w-4 mr-1 text-muted-foreground" />
                        {username}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          {wsStatus === 'connected' ? (
            <span className="flex items-center">
              <div className="h-2 w-2 rounded-full bg-green-500 mr-2" />
              Connected to chat server
            </span>
          ) : wsStatus === 'connecting' ? (
            <span className="flex items-center">
              <div className="h-2 w-2 rounded-full bg-yellow-500 mr-2" />
              Connecting to chat server...
            </span>
          ) : (
            <span className="flex items-center">
              <div className="h-2 w-2 rounded-full bg-red-500 mr-2" />
              Disconnected from chat server
            </span>
          )}
        </CardFooter>
      </Card>
    </AdminLayout>
  );
};

export default AdminChat;