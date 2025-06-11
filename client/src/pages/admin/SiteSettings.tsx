import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Upload, X } from "lucide-react";

const SiteSettings = () => {
  const { toast } = useToast();
  const [imageUrl, setImageUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const { data: profilePicture, isLoading } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const updateProfilePictureMutation = useMutation({
    mutationFn: async (url: string) => {
      const res = await apiRequest("POST", "/api/site-settings", {
        key: "profile_picture_url",
        value: url
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/profile_picture_url"] });
      toast({
        title: "Profile picture updated",
        description: "The profile picture has been successfully updated.",
      });
      setImageUrl("");
      setPreviewUrl("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating profile picture",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeProfilePictureMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/site-settings", {
        key: "profile_picture_url",
        value: ""
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/profile_picture_url"] });
      toast({
        title: "Profile picture removed",
        description: "The profile picture has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error removing profile picture",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleImageUrlChange = (url: string) => {
    setImageUrl(url);
    setPreviewUrl(url);
  };

  const handleUpdateProfilePicture = () => {
    if (!imageUrl.trim()) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid image URL.",
        variant: "destructive",
      });
      return;
    }
    updateProfilePictureMutation.mutate(imageUrl.trim());
  };

  const handleRemoveProfilePicture = () => {
    removeProfilePictureMutation.mutate();
  };

  if (isLoading) {
    return (
      <AdminLayout title="Site Settings">
        <div className="flex items-center justify-center py-8">
          <div className="text-center">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Site Settings">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Profile Picture Management
            </CardTitle>
            <CardDescription>
              Manage the profile picture displayed on the homepage
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Profile Picture */}
            <div>
              <Label className="text-sm font-medium">Current Profile Picture</Label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
                  {profilePicture?.value ? (
                    <img 
                      src={profilePicture.value} 
                      alt="Current profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-lg text-primary/60 font-bold">DS</div>
                  )}
                </div>
                {profilePicture?.value && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRemoveProfilePicture}
                    disabled={removeProfilePictureMutation.isPending}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                )}
              </div>
            </div>

            {/* Upload New Picture */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="imageUrl">Image URL</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Enter a direct URL to an image file (jpg, png, gif, etc.)
                </p>
              </div>

              {/* Preview */}
              {previewUrl && (
                <div>
                  <Label className="text-sm font-medium">Preview</Label>
                  <div className="mt-2">
                    <div className="w-16 h-16 rounded-full bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
                      <img 
                        src={previewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        onError={() => setPreviewUrl("")}
                      />
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUpdateProfilePicture}
                disabled={!imageUrl.trim() || updateProfilePictureMutation.isPending}
              >
                {updateProfilePictureMutation.isPending ? "Updating..." : "Update Profile Picture"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default SiteSettings;