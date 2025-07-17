import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { Upload, X, ImageIcon } from "lucide-react";

const SiteSettings = () => {
  const { toast } = useToast();
  const [selectedProfileFile, setSelectedProfileFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string>("");
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedBannerFile, setSelectedBannerFile] = useState<File | null>(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string>("");
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  const { data: profilePicture, isLoading: profileLoading } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage, isLoading: bannerLoading } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/banner_image_url"],
  });

  const uploadProfilePictureMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('profilePicture', file);
      
      const res = await fetch("/api/upload-profile-picture", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Upload failed");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/profile_picture_url"] });
      toast({
        title: "Profile picture uploaded",
        description: "The profile picture has been successfully uploaded.",
      });
      setSelectedFile(null);
      setPreviewUrl("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error uploading profile picture",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeProfilePictureMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/profile-picture", {
        method: "DELETE",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Remove failed");
      }
      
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

  const uploadBannerImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('bannerImage', file);
      
      const res = await fetch("/api/upload-banner-image", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Upload failed");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/banner_image_url"] });
      toast({
        title: "Banner image uploaded",
        description: "The banner image has been successfully uploaded.",
      });
      setSelectedBannerFile(null);
      setBannerPreviewUrl("");
      if (bannerFileInputRef.current) {
        bannerFileInputRef.current.value = "";
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error uploading banner image",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeBannerImageMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/banner-image", {
        method: "DELETE",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Remove failed");
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/banner_image_url"] });
      toast({
        title: "Banner image removed",
        description: "The banner image has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error removing banner image",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleProfileFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select a valid image file (JPEG, PNG, GIF, or WebP).",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedProfileFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select a valid image file (JPEG, PNG, GIF, or WebP).",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedBannerFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setBannerPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProfileClick = () => {
    if (selectedProfileFile) {
      uploadProfilePictureMutation.mutate(selectedProfileFile);
    }
  };

  const handleUploadBannerClick = () => {
    if (selectedBannerFile) {
      uploadBannerImageMutation.mutate(selectedBannerFile);
    }
  };

  const handleRemoveProfilePicture = () => {
    removeProfilePictureMutation.mutate();
  };

  const handleRemoveBannerImage = () => {
    removeBannerImageMutation.mutate();
  };

  const handleChooseProfileFileClick = () => {
    profileFileInputRef.current?.click();
  };

  const handleChooseBannerFileClick = () => {
    bannerFileInputRef.current?.click();
  };

  if (profileLoading || bannerLoading) {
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
                <Label htmlFor="fileInput">Upload Profile Picture</Label>
                <div className="mt-2 space-y-3">
                  <Input
                    ref={profileFileInputRef}
                    id="profileFileInput"
                    type="file"
                    accept="image/*"
                    onChange={handleProfileFileSelect}
                    className="hidden"
                  />
                  
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleChooseProfileFileClick}
                      className="flex items-center gap-2"
                    >
                      <ImageIcon className="h-4 w-4" />
                      Choose File
                    </Button>
                    
                    {selectedProfileFile && (
                      <span className="text-sm text-muted-foreground">
                        {selectedProfileFile.name} ({(selectedProfileFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground">
                    Select an image file (JPEG, PNG, GIF, or WebP) up to 5MB
                  </p>
                </div>
              </div>

              {/* Preview */}
              {profilePreviewUrl && (
                <div>
                  <Label className="text-sm font-medium">Preview</Label>
                  <div className="mt-2">
                    <div className="w-16 h-16 rounded-full bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden">
                      <img 
                        src={profilePreviewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUploadProfileClick}
                disabled={!selectedProfileFile || uploadProfilePictureMutation.isPending}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {uploadProfilePictureMutation.isPending ? "Uploading..." : "Upload Profile Picture"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Banner Image Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Banner Image Management
            </CardTitle>
            <CardDescription>
              Manage the banner image displayed on the website
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Banner Image */}
            <div>
              <Label className="text-sm font-medium">Current Banner Image</Label>
              <div className="mt-2 flex items-center gap-4">
                <div className="w-48 h-24 bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden rounded-lg">
                  {bannerImage?.value ? (
                    <img 
                      src={bannerImage.value} 
                      alt="Current banner" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-sm text-primary/60 font-medium">No Banner</div>
                  )}
                </div>
                {bannerImage?.value && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRemoveBannerImage}
                    disabled={removeBannerImageMutation.isPending}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                )}
              </div>
            </div>

            {/* Upload New Banner */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="bannerFileInput">Upload Banner Image</Label>
                <div className="mt-2 space-y-3">
                  <Input
                    ref={bannerFileInputRef}
                    id="bannerFileInput"
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileSelect}
                    className="hidden"
                  />
                  
                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleChooseBannerFileClick}
                      className="flex items-center gap-2"
                    >
                      <ImageIcon className="h-4 w-4" />
                      Choose File
                    </Button>
                    
                    {selectedBannerFile && (
                      <span className="text-sm text-muted-foreground">
                        {selectedBannerFile.name} ({(selectedBannerFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground">
                    Select a banner image (JPEG, PNG, GIF, or WebP) up to 5MB. Recommended aspect ratio: 16:9 for optimal display.
                  </p>
                </div>
              </div>

              {/* Preview */}
              {bannerPreviewUrl && (
                <div>
                  <Label className="text-sm font-medium">Preview</Label>
                  <div className="mt-2">
                    <div className="w-48 h-24 bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden rounded-lg">
                      <img 
                        src={bannerPreviewUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUploadBannerClick}
                disabled={!selectedBannerFile || uploadBannerImageMutation.isPending}
                className="flex items-center gap-2"
              >
                <Upload className="h-4 w-4" />
                {uploadBannerImageMutation.isPending ? "Uploading..." : "Upload Banner Image"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default SiteSettings;