import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLayout from "@/components/admin/AdminLayout";
import { Inbox, MessageCircle, FileText, AlertCircle, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";

const AdminDashboard = () => {
  // Fetch contact form entries
  const { data: contactEntries = [] } = useQuery({
    queryKey: ['/api/admin/contact-entries'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/admin/contact-entries');
      if (!res.ok) {
        throw new Error('Failed to fetch contact entries');
      }
      return res.json();
    },
  });
  
  // Calculate stats
  const unreadMessages = contactEntries.filter(entry => !entry.hasBeenRead).length;
  const totalMessages = contactEntries.length;
  
  // Get recent messages
  const recentMessages = contactEntries
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);
  
  return (
    <AdminLayout title="Dashboard">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
            <Inbox className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMessages}</div>
            <p className="text-xs text-muted-foreground">
              Contact form submissions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadMessages}</div>
            <p className="text-xs text-muted-foreground">
              Pending response
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Content Items</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">
              Publications, achievements, and blog posts
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="recent" className="mt-6">
        <TabsList>
          <TabsTrigger value="recent">Recent Activity</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>
        <TabsContent value="recent" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Messages</CardTitle>
              <CardDescription>
                Latest contact form submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentMessages.length === 0 && (
                  <p className="text-sm text-muted-foreground">No recent messages</p>
                )}
                
                {recentMessages.map(message => (
                  <div key={message.id} className="flex items-start gap-4 border-b pb-4 last:border-0">
                    <div className={`mt-1 rounded-full p-2 ${message.hasBeenRead ? 'bg-secondary' : 'bg-primary'}`}>
                      {message.hasBeenRead ? (
                        <MessageCircle className="h-4 w-4 text-secondary-foreground" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-primary-foreground" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium leading-none">{message.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          <Clock className="inline h-3 w-3 mr-1" />
                          {formatDistanceToNow(new Date(message.date), { addSuffix: true })}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        From: {message.name} ({message.email})
                      </p>
                      <p className="text-sm text-muted-foreground line-clamp-2">{message.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="messages">
          <Card>
            <CardHeader>
              <CardTitle>Message Inbox</CardTitle>
              <CardDescription>
                Manage your contact form submissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                View all messages in the Messages section of the admin console.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminDashboard;