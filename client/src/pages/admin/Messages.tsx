import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Eye, EyeOff, Search, Mail, X, CheckCircle, Clock, Calendar } from "lucide-react";

interface ContactFormEntry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  hasBeenRead: boolean;
}

const AdminMessages = () => {
  const [selectedMessage, setSelectedMessage] = useState<ContactFormEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  
  // Fetch contact form entries
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['/api/admin/contact-entries'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/contact-entries');
      if (!res.ok) {
        throw new Error('Failed to fetch contact entries');
      }
      return res.json();
    },
  });
  
  // Mark a message as read
  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest('PATCH', `/api/admin/contact-entries/${id}/mark-read`);
      if (!res.ok) {
        throw new Error('Failed to mark message as read');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/contact-entries'] });
      toast({
        title: "Message updated",
        description: "Message marked as read",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Filter messages based on search query
  const filteredMessages = messages.filter(message => 
    message.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    message.message.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // Handle opening a message
  const handleOpenMessage = (message: ContactFormEntry) => {
    setSelectedMessage(message);
    
    // If the message hasn't been read, mark it as read
    if (!message.hasBeenRead) {
      markAsReadMutation.mutate(message.id);
    }
  };
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return format(date, "MMMM d, yyyy 'at' h:mm a");
  };
  
  return (
    <AdminLayout title="Messages">
      <Card>
        <CardHeader>
          <CardTitle>Contact Form Submissions</CardTitle>
          <CardDescription>
            View and manage messages from the contact form
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search messages..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground hover:text-foreground"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading messages...</p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-8">
              <Mail className="mx-auto h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">
                {searchQuery ? "No messages found matching your search" : "No messages received yet"}
              </p>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12"></TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMessages.map((message) => (
                    <TableRow key={message.id}>
                      <TableCell>
                        {message.hasBeenRead ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-primary" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center">
                          {message.subject}
                          {!message.hasBeenRead && (
                            <Badge variant="default" className="ml-2">New</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{message.name}</TableCell>
                      <TableCell>{format(new Date(message.date), "MMM d, yyyy")}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleOpenMessage(message)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Message detail dialog */}
      <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
        <DialogContent className="max-w-3xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedMessage.subject}</DialogTitle>
                <DialogDescription className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 pt-2">
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-1" />
                    <span className="text-sm">{selectedMessage.name} &lt;{selectedMessage.email}&gt;</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span className="text-sm">{formatDate(selectedMessage.date)}</span>
                    </div>
                    <Badge variant={selectedMessage.hasBeenRead ? "outline" : "default"}>
                      {selectedMessage.hasBeenRead ? 
                        <span className="flex items-center">
                          <CheckCircle className="h-3 w-3 mr-1" /> Read
                        </span> : 
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" /> New
                        </span>
                      }
                    </Badge>
                  </div>
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 border-t pt-4">
                <pre className="whitespace-pre-wrap font-sans text-sm p-4 bg-secondary/10 rounded-md">
                  {selectedMessage.message}
                </pre>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="ghost" onClick={() => setSelectedMessage(null)}>
                  Close
                </Button>
                {!selectedMessage.hasBeenRead && (
                  <Button 
                    onClick={() => {
                      markAsReadMutation.mutate(selectedMessage.id);
                      setSelectedMessage(prev => prev ? { ...prev, hasBeenRead: true } : null);
                    }}
                    disabled={markAsReadMutation.isPending}
                  >
                    {markAsReadMutation.isPending ? "Marking as read..." : "Mark as read"}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminMessages;