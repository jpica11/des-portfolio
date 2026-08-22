import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Home, BookOpen, User, Library, Mail, Settings, Edit } from "lucide-react";
import { Link } from "wouter";

const AdminContent = () => {
  // Fetch contact form entries
  const { data: contactEntries = [] } = useQuery({
    queryKey: ['/api/admin/contact-entries'],
    queryFn: async () => {
      const res = await fetch('/api/admin/contact-entries');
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
    <AdminLayout title="Content Management">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Website Pages Management</CardTitle>
            <CardDescription>
              Manage content for all pages on your website. Edit text, upload images, and update page content.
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
                    <CardContent className="pt-0 space-y-2">
                      <p className="text-sm text-muted-foreground mb-3">
                        {page.description}
                      </p>
                      <Link href={page.editPath}>
                        <Button variant="outline" size="sm" className="w-full">
                          <Edit className="h-4 w-4 mr-2" />
                          {page.id === 'contact' ? 'View Messages' : 'Edit Content'}
                        </Button>
                      </Link>
                      {page.id === 'blog' && (
                        <Link href="/admin/blog-posts">
                          <Button variant="outline" size="sm" className="w-full">
                            <BookOpen className="h-4 w-4 mr-2" />
                            Manage Posts
                          </Button>
                        </Link>
                      )}
                      {page.id === 'resources' && (
                        <Link href="/admin/resources">
                          <Button variant="outline" size="sm" className="w-full">
                            <Library className="h-4 w-4 mr-2" />
                            Manage Resources
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common content management tasks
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
                    <Mail className="h-4 w-4" />
                    Contact Messages
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-3">
                    {totalMessages > 0 ? `${unreadMessages} unread messages` : 'No messages yet'}
                  </p>
                  <Link href="/admin/messages">
                    <Button variant="outline" size="sm" className="w-full">
                      <Mail className="h-4 w-4 mr-2" />
                      View Messages
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminContent;