import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Upload, X, ImageIcon, RotateCw, Youtube, Linkedin, Github, Instagram, Facebook } from "lucide-react";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { SocialMediaLinks, socialMediaSchema } from "@shared/schema";
import { TikTokIcon } from "@/lib/socialIcons";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

// Helper function to create a crop for images
function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

// Social Media Settings Component
const SocialMediaSettings = () => {
  const { toast } = useToast();

  // Fetch current social media links
  const { data: socialLinksData, isLoading } = useQuery<{key: string, value: string | null}>({
    queryKey: ["/api/site-settings/social_media_links"],
  });

  const currentLinks: SocialMediaLinks = socialLinksData?.value 
    ? JSON.parse(socialLinksData.value) 
    : {};

  const form = useForm<SocialMediaLinks>({
    resolver: zodResolver(socialMediaSchema),
    defaultValues: {
      youtube: currentLinks.youtube || "",
      tiktok: currentLinks.tiktok || "",
      linkedin: currentLinks.linkedin || "",
      instagram: currentLinks.instagram || "",
      facebook: currentLinks.facebook || "",
      github: currentLinks.github || "",
      orcid: currentLinks.orcid || "",
      researchgate: currentLinks.researchgate || "",
      googlescholar: currentLinks.googlescholar || "",
    },
  });

  const updateSocialLinksMutation = useMutation({
    mutationFn: async (data: SocialMediaLinks) => {
      const response = await apiRequest("PUT", "/api/site-settings/social_media_links", {
        setting_value: JSON.stringify(data)
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Social media links updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/site-settings/social_media_links"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: "Failed to update social media links",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SocialMediaLinks) => {
    updateSocialLinksMutation.mutate(data);
  };

  if (isLoading) {
    return <div>Loading social media settings...</div>;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="youtube"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Youtube className="h-4 w-4" />
                  YouTube Channel URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://youtube.com/@channel" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tiktok"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <TikTokIcon className="h-4 w-4" />
                  TikTok Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://tiktok.com/@username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="linkedin"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Linkedin className="h-4 w-4" />
                  LinkedIn Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://linkedin.com/in/username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="instagram"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Instagram className="h-4 w-4" />
                  Instagram Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://instagram.com/username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="facebook"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Facebook className="h-4 w-4" />
                  Facebook Page URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://facebook.com/username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="github"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <Github className="h-4 w-4" />
                  GitHub Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://github.com/username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="orcid"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <span className="text-xs font-bold border rounded px-1">OR</span>
                  ORCID Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://orcid.org/0000-0000-0000-0000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="researchgate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <span className="text-xs font-bold border rounded px-1">RG</span>
                  ResearchGate Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://researchgate.net/profile/username" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="googlescholar"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2">
                  <span className="text-xs font-bold border rounded px-1">GS</span>
                  Google Scholar Profile URL
                </FormLabel>
                <FormControl>
                  <Input placeholder="https://scholar.google.com/citations?user=xxx" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <Button type="submit" disabled={updateSocialLinksMutation.isPending} className="w-full">
          {updateSocialLinksMutation.isPending ? "Updating..." : "Update Social Media Links"}
        </Button>
      </form>
    </Form>
  );
};

const SiteSettings = () => {
  const { toast } = useToast();
  
  // Profile picture states
  const [selectedProfileFile, setSelectedProfileFile] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string>("");
  const [profileCrop, setProfileCrop] = useState<Crop>();
  const [profileImageRef, setProfileImageRef] = useState<HTMLImageElement | null>(null);
  const [showProfileCrop, setShowProfileCrop] = useState(false);
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  
  // Banner image states
  const [selectedBannerFile, setSelectedBannerFile] = useState<File | null>(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string>("");
  const [bannerCrop, setBannerCrop] = useState<Crop>();
  const [bannerImageRef, setBannerImageRef] = useState<HTMLImageElement | null>(null);
  const [showBannerCrop, setShowBannerCrop] = useState(false);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  const { data: profilePicture, isLoading: profileLoading } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/profile_picture_url"],
  });

  const { data: bannerImage, isLoading: bannerLoading } = useQuery<{ key: string; value: string | null }>({
    queryKey: ["/api/site-settings/banner_image_url"],
  });

  // Crop canvas helper
  const getCroppedImg = useCallback((image: HTMLImageElement, crop: Crop): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Could not get canvas context');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width * scaleX,
      crop.height * scaleY
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error('Failed to create blob from canvas');
        }
        resolve(blob);
      }, 'image/jpeg', 0.95);
    });
  }, []);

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
      setSelectedProfileFile(null);
      setProfilePreviewUrl("");
      setShowProfileCrop(false);
      if (profileFileInputRef.current) {
        profileFileInputRef.current.value = "";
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
      setShowBannerCrop(false);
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
        setShowProfileCrop(true);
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
        setShowBannerCrop(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadProfileClick = async () => {
    if (selectedProfileFile && profileImageRef && profileCrop) {
      try {
        const croppedBlob = await getCroppedImg(profileImageRef, profileCrop);
        const croppedFile = new File([croppedBlob], selectedProfileFile.name, { type: 'image/jpeg' });
        uploadProfilePictureMutation.mutate(croppedFile);
      } catch (error) {
        toast({
          title: "Error processing image",
          description: "Failed to crop the image. Please try again.",
          variant: "destructive",
        });
      }
    } else if (selectedProfileFile) {
      uploadProfilePictureMutation.mutate(selectedProfileFile);
    }
  };

  const handleUploadBannerClick = async () => {
    if (selectedBannerFile && bannerImageRef && bannerCrop) {
      try {
        const croppedBlob = await getCroppedImg(bannerImageRef, bannerCrop);
        const croppedFile = new File([croppedBlob], selectedBannerFile.name, { type: 'image/jpeg' });
        uploadBannerImageMutation.mutate(croppedFile);
      } catch (error) {
        toast({
          title: "Error processing image",
          description: "Failed to crop the image. Please try again.",
          variant: "destructive",
        });
      }
    } else if (selectedBannerFile) {
      uploadBannerImageMutation.mutate(selectedBannerFile);
    }
  };

  const onProfileImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setProfileImageRef(e.currentTarget);
    setProfileCrop(centerAspectCrop(width, height, 1)); // Square aspect ratio for profile
  }, []);

  const onBannerImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setBannerImageRef(e.currentTarget);
    setBannerCrop(centerAspectCrop(width, height, 16 / 9)); // 16:9 aspect ratio for banner
  }, []);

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
        {/* Profile Picture Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Profile Picture
            </CardTitle>
            <CardDescription>
              Manage your profile picture. You can crop and position images after uploading.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Profile Picture Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Profile Picture</Label>
              </div>
              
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
                      onClick={() => removeProfilePictureMutation.mutate()}
                      disabled={removeProfilePictureMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              {/* Upload New Profile Picture */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="profileFileInput">Upload New Profile Picture</Label>
                  <div className="mt-2 space-y-3">
                    <Input
                      ref={profileFileInputRef}
                      id="profileFileInput"
                      type="file"
                      accept="image/*"
                      onChange={handleProfileFileSelect}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => profileFileInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Profile Picture
                    </Button>
                  </div>
                </div>

                {/* Profile Picture Preview and Crop */}
                {profilePreviewUrl && showProfileCrop && (
                  <div className="space-y-4">
                    <div className="border rounded-lg p-4">
                      <Label className="text-sm font-medium">Crop Profile Picture</Label>
                      <div className="mt-2 max-w-md mx-auto">
                        <ReactCrop
                          crop={profileCrop}
                          onChange={(c) => setProfileCrop(c)}
                          aspect={1}
                          circularCrop
                        >
                          <img
                            src={profilePreviewUrl}
                            alt="Profile preview"
                            onLoad={onProfileImageLoad}
                            className="max-w-full h-auto"
                          />
                        </ReactCrop>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleUploadProfileClick}
                        disabled={uploadProfilePictureMutation.isPending}
                        className="flex-1"
                      >
                        {uploadProfilePictureMutation.isPending ? "Uploading..." : "Upload Profile Picture"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowProfileCrop(false);
                          setProfilePreviewUrl("");
                          setSelectedProfileFile(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Banner Image Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Profile Section Background
            </CardTitle>
            <CardDescription>
              Manage the background image that appears behind your profile picture and intro text.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Banner Image Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Background Image</Label>
              </div>
              
              {/* Current Banner Image */}
              <div>
                <Label className="text-sm font-medium">Current Background Image</Label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="w-32 h-18 bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden rounded-lg">
                    {bannerImage?.value ? (
                      <img 
                        src={bannerImage.value} 
                        alt="Current banner" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-sm text-primary/60 font-bold">No Background</div>
                    )}
                  </div>
                  {bannerImage?.value && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeBannerImageMutation.mutate()}
                      disabled={removeBannerImageMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              {/* Upload New Banner Image */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="bannerFileInput">Upload New Background Image</Label>
                  <div className="mt-2 space-y-3">
                    <Input
                      ref={bannerFileInputRef}
                      id="bannerFileInput"
                      type="file"
                      accept="image/*"
                      onChange={handleBannerFileSelect}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => bannerFileInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Background Image
                    </Button>
                  </div>
                </div>

                {/* Banner Image Preview and Crop */}
                {bannerPreviewUrl && showBannerCrop && (
                  <div className="space-y-4">
                    <div className="border rounded-lg p-4">
                      <Label className="text-sm font-medium">Crop Background Image</Label>
                      <div className="mt-2 max-w-2xl mx-auto">
                        <ReactCrop
                          crop={bannerCrop}
                          onChange={(c) => setBannerCrop(c)}
                          aspect={16 / 9}
                        >
                          <img
                            src={bannerPreviewUrl}
                            alt="Banner preview"
                            onLoad={onBannerImageLoad}
                            className="max-w-full h-auto"
                          />
                        </ReactCrop>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleUploadBannerClick}
                        disabled={uploadBannerImageMutation.isPending}
                        className="flex-1"
                      >
                        {uploadBannerImageMutation.isPending ? "Uploading..." : "Upload Banner Image"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowBannerCrop(false);
                          setBannerPreviewUrl("");
                          setSelectedBannerFile(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Site Header & Title Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Site Header & Title
            </CardTitle>
            <CardDescription>
              Manage your site header and homepage title text.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label htmlFor="siteTitle">Site Title</Label>
                <Input
                  id="siteTitle"
                  placeholder="Dennis Szymanski, PhD"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="pageTitle">Homepage Title</Label>
                <Input
                  id="pageTitle"
                  placeholder="Dr. Dennis Szymanski"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="pageSubtitle">Homepage Subtitle</Label>
                <Input
                  id="pageSubtitle"
                  placeholder="Material Science Researcher & Semiconductor Specialist"
                  className="mt-2"
                />
              </div>
              <Button className="w-full">
                Save Header Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Social Media Links Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Social Media Links
            </CardTitle>
            <CardDescription>
              Manage your social media links that appear in the top header.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SocialMediaSettings />
          </CardContent>
        </Card>

        {/* Homepage Image Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Homepage Image
            </CardTitle>
            <CardDescription>
              Manage the main image on your homepage banner section.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                <Label className="text-base font-medium">Homepage Image</Label>
              </div>
              
              {/* Current Homepage Image */}
              <div>
                <Label className="text-sm font-medium">Current Homepage Image</Label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="w-32 h-24 bg-secondary/20 border-2 border-primary/20 flex items-center justify-center overflow-hidden rounded-lg">
                    <img 
                      src="https://images.unsplash.com/photo-1581093806997-124204d9fa9d?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80" 
                      alt="Current homepage" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Remove
                  </Button>
                </div>
              </div>

              {/* Upload New Homepage Image */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="homepageFileInput">Upload New Homepage Image</Label>
                  <div className="mt-2 space-y-3">
                    <Input
                      id="homepageFileInput"
                      type="file"
                      accept="image/*"
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Choose Homepage Image
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default SiteSettings;