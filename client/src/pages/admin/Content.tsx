import AdminLayout from "@/components/admin/AdminLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarChart, FileText, Trophy, PenTool, AlertCircle } from "lucide-react";

const AdminContent = () => {
  return (
    <AdminLayout title="Content Management">
      <Tabs defaultValue="publications">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="publications" className="flex items-center">
            <FileText className="mr-2 h-4 w-4" /> Publications
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex items-center">
            <Trophy className="mr-2 h-4 w-4" /> Achievements
          </TabsTrigger>
          <TabsTrigger value="blog" className="flex items-center">
            <PenTool className="mr-2 h-4 w-4" /> Blog Posts
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center">
            <BarChart className="mr-2 h-4 w-4" /> Analytics
          </TabsTrigger>
        </TabsList>
        
        <div className="mt-6">
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Content Management Coming Soon</AlertTitle>
            <AlertDescription>
              This feature is currently under development. Check back soon for updates.
            </AlertDescription>
          </Alert>
          
          <TabsContent value="publications">
            <Card>
              <CardHeader>
                <CardTitle>Publications Management</CardTitle>
                <CardDescription>
                  Add, edit, or remove your academic publications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  This functionality will allow you to manage all your research publications,
                  including adding new ones, updating existing entries, and organizing them by category.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle>Achievements Management</CardTitle>
                <CardDescription>
                  Add, edit, or remove your academic and professional achievements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  This functionality will allow you to showcase your awards, grants, and other
                  professional accomplishments with rich content and media.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="blog">
            <Card>
              <CardHeader>
                <CardTitle>Blog Post Management</CardTitle>
                <CardDescription>
                  Create, edit, or publish blog content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  This functionality will include a rich text editor for creating blog posts with
                  images, code snippets, mathematical equations, and other academic content.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="stats">
            <Card>
              <CardHeader>
                <CardTitle>Website Analytics</CardTitle>
                <CardDescription>
                  View site statistics and visitor data
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  This functionality will provide insights into page views, popular content,
                  and visitor demographics to help you understand your audience.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </AdminLayout>
  );
};

export default AdminContent;