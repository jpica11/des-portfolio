import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminLayout from "@/components/admin/AdminLayout";
import { Save, Upload, X, Home, User, BookOpen, Library, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { useRoute } from "wouter";

interface PageContent {
  title: string;
  subtitle?: string;
  content: string;
  metaDescription?: string;
  customFields?: Record<string, any>;
}

const PageEditor = () => {
  const { toast } = useToast();
  const [match, params] = useRoute("/admin/page-editor/:pageId");
  const pageId = params?.pageId || "";
  
  const [formData, setFormData] = useState<PageContent>({
    title: "",
    subtitle: "",
    content: "",
    metaDescription: "",
    customFields: {}
  });

  // Fetch page content
  const { data: pageContent, isLoading } = useQuery({
    queryKey: ["/api/admin/page-content", pageId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/page-content/${pageId}`);
      if (!res.ok) {
        throw new Error("Failed to fetch page content");
      }
      return res.json();
    },
    enabled: !!pageId,
  });

  // Fetch site settings for images
  const { data: profilePicture } = useQuery({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage } = useQuery({
    queryKey: ["/api/site-settings/banner_image_url"],
  });

  // Update page content mutation
  const updatePageMutation = useMutation({
    mutationFn: async (data: PageContent) => {
      const res = await fetch(`/api/admin/page-content/${pageId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Update failed");
      }
      
      return res.json();
    },
    onSuccess: () => {
      // Invalidate both admin and public cache
      queryClient.invalidateQueries({ queryKey: ["/api/admin/page-content", pageId] });
      queryClient.invalidateQueries({ queryKey: ["/api/page-content", pageId] });
      toast({
        title: "Page updated",
        description: "The page content has been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating page",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Set form data when page content loads
  useEffect(() => {
    if (pageContent) {
      setFormData({
        title: pageContent.title || "",
        subtitle: pageContent.subtitle || "",
        content: pageContent.content || "",
        metaDescription: pageContent.metaDescription || "",
        customFields: pageContent.customFields || {}
      });
    }
  }, [pageContent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePageMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof PageContent, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getPageIcon = (pageId: string) => {
    const icons = {
      home: Home,
      about: User,
      blog: BookOpen,
      resources: Library,
    };
    return icons[pageId as keyof typeof icons] || Home;
  };

  const getPageTitle = (pageId: string) => {
    const titles = {
      home: "Homepage",
      about: "About Me",
      blog: "Blog",
      resources: "Resources",
    };
    return titles[pageId as keyof typeof titles] || "Page";
  };

  const getPageDescription = (pageId: string) => {
    const descriptions = {
      home: "Edit the main landing page content and introduction",
      about: "Update your detailed biography and credentials",
      blog: "Manage blog posts and academic insights",
      resources: "Update academic tools and research databases",
    };
    return descriptions[pageId as keyof typeof descriptions] || "Edit page content";
  };

  if (isLoading) {
    return (
      <AdminLayout title={`Edit ${getPageTitle(pageId)}`}>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">Loading page content...</div>
        </div>
      </AdminLayout>
    );
  }

  const PageIcon = getPageIcon(pageId);

  return (
    <AdminLayout title={`Edit ${getPageTitle(pageId)}`}>
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PageIcon className="h-5 w-5" />
              {getPageTitle(pageId)} Editor
            </CardTitle>
            <CardDescription>
              {getPageDescription(pageId)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="media">Media</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="content" className="space-y-4">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="title">Page Title</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => handleInputChange("title", e.target.value)}
                        placeholder="Enter page title"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="subtitle">Subtitle (Optional)</Label>
                      <Input
                        id="subtitle"
                        value={formData.subtitle}
                        onChange={(e) => handleInputChange("subtitle", e.target.value)}
                        placeholder="Enter subtitle"
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="content">Page Content</Label>
                    <Textarea
                      id="content"
                      value={formData.content}
                      onChange={(e) => handleInputChange("content", e.target.value)}
                      placeholder="Enter page content"
                      rows={12}
                      className="mt-1"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      You can use Markdown formatting for rich text content.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="metaDescription">Meta Description (SEO)</Label>
                    <Textarea
                      id="metaDescription"
                      value={formData.metaDescription}
                      onChange={(e) => handleInputChange("metaDescription", e.target.value)}
                      placeholder="Enter meta description for search engines"
                      rows={3}
                      className="mt-1"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={updatePageMutation.isPending}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {updatePageMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="media" className="space-y-4">
                <div className="grid gap-6 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Profile Picture</CardTitle>
                      <CardDescription>
                        Used on the homepage and about page
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
                          {profilePicture?.value ? (
                            <img 
                              src={profilePicture.value} 
                              alt="Profile" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="h-6 w-6 text-primary/60" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {profilePicture?.value ? "Profile picture uploaded" : "No profile picture"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Manage in Site Settings
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Banner Image</CardTitle>
                      <CardDescription>
                        Used as page header background
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-8 bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden rounded">
                          {bannerImage?.value ? (
                            <img 
                              src={bannerImage.value} 
                              alt="Banner" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-primary/60" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {bannerImage?.value ? "Banner image uploaded" : "No banner image"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Manage in Site Settings
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="settings" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Page Settings</CardTitle>
                    <CardDescription>
                      Configure page-specific settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Page Status</p>
                          <p className="text-xs text-muted-foreground">
                            This page is currently active and visible to visitors
                          </p>
                        </div>
                        <span className="text-xs text-green-600 font-medium">Active</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Last Updated</p>
                          <p className="text-xs text-muted-foreground">
                            {pageContent?.updatedAt ? 
                              new Date(pageContent.updatedAt).toLocaleDateString() : 
                              "Never"
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default PageEditor;