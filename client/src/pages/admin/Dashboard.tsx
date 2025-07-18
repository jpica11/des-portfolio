import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/admin/AdminLayout";
import { Inbox, MessageCircle, FileText, AlertCircle, Clock, Home, BookOpen, User, Library, Mail, Settings, Edit } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";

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

  // Fetch site settings for profile picture
  const { data: profilePicture } = useQuery({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage } = useQuery({
    queryKey: ["/api/site-settings/banner_image_url"],
  });
  
  // Calculate stats
  const unreadMessages = contactEntries.filter(entry => !entry.hasBeenRead).length;
  const totalMessages = contactEntries.length;
  
  // Get recent messages
  const recentMessages = contactEntries
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  // Website pages data
  const pages = [
    {
      id: 'home',
      title: 'Homepage',
      icon: Home,
      description: 'Main landing page with profile introduction',
      status: profilePicture?.value ? 'Complete' : 'Needs Profile Picture',
      statusColor: profilePicture?.value ? 'text-green-600' : 'text-yellow-600',
      editPath: '/admin/page-editor/home'
    },
    {
      id: 'about',
      title: 'About Me',
      icon: User,
      description: 'Detailed biography and credentials',
      status: 'Active',
      statusColor: 'text-green-600',
      editPath: '/admin/page-editor/about'
    },
    {
      id: 'blog',
      title: 'Blog',
      icon: BookOpen,
      description: 'Academic insights and research updates',
      status: 'Active',
      statusColor: 'text-green-600',
      editPath: '/admin/page-editor/blog'
    },
    {
      id: 'resources',
      title: 'Resources',
      icon: Library,
      description: 'Academic tools and research databases',
      status: 'Active',
      statusColor: 'text-green-600',
      editPath: '/admin/page-editor/resources'
    },
    {
      id: 'contact',
      title: 'Contact',
      icon: Mail,
      description: 'Contact form and professional information',
      status: totalMessages > 0 ? `${unreadMessages} unread` : 'No messages',
      statusColor: unreadMessages > 0 ? 'text-blue-600' : 'text-gray-600',
      editPath: '/admin/messages'
    }
  ];
  
  return (
    <AdminLayout title="Dashboard">
      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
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
            <CardTitle className="text-sm font-medium">Profile Picture</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profilePicture?.value ? '✓' : '✗'}</div>
            <p className="text-xs text-muted-foreground">
              {profilePicture?.value ? 'Uploaded' : 'Not uploaded'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Banner Image</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bannerImage?.value ? '✓' : '✗'}</div>
            <p className="text-xs text-muted-foreground">
              {bannerImage?.value ? 'Uploaded' : 'Not uploaded'}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="pages" className="mt-6">
        <TabsList>
          <TabsTrigger value="pages">Website Pages</TabsTrigger>
          <TabsTrigger value="recent">Recent Activity</TabsTrigger>
          <TabsTrigger value="settings">Quick Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="pages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Website Pages Management</CardTitle>
              <CardDescription>
                Manage content for all pages on your website
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pages.map(page => {
                  const Icon = page.icon;
                  return (
                    <Card key={page.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Icon className="h-5 w-5 text-primary" />
                            <CardTitle className="text-base">{page.title}</CardTitle>
                          </div>
                          <span className={`text-xs font-medium ${page.statusColor}`}>
                            {page.status}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground mb-3">
                          {page.description}
                        </p>
                        <Link href={page.editPath}>
                          <Button variant="outline" size="sm" className="w-full">
                            <Edit className="h-4 w-4 mr-2" />
                            {page.id === 'contact' ? 'View Messages' : 'Edit Content'}
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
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
                
                {recentMessages.length > 0 && (
                  <div className="pt-4">
                    <Link href="/admin/messages">
                      <Button variant="outline" className="w-full">
                        View All Messages
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quick Settings</CardTitle>
              <CardDescription>
                Manage your website's appearance and functionality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Site Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground mb-3">
                      Upload profile picture, banner image, and configure site settings
                    </p>
                    <Link href="/admin/settings">
                      <Button variant="outline" size="sm" className="w-full">
                        <Settings className="h-4 w-4 mr-2" />
                        Site Settings
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <MessageCircle className="h-4 w-4" />
                      Admin Chat
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground mb-3">
                      Real-time communication and support chat
                    </p>
                    <Link href="/admin/chat">
                      <Button variant="outline" size="sm" className="w-full">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Open Chat
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminDashboard;