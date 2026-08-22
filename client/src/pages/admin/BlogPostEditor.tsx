import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation, Link } from "wouter";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, Save, ArrowLeft } from "lucide-react";
import type { BlogPost } from "@shared/schema";

const BlogPostEditor = () => {
  const [, navigate] = useLocation();
  const [matchEdit, editParams] = useRoute("/admin/blog-posts/:id/edit");
  const isEditing = !!matchEdit;
  const postId = editParams?.id ? parseInt(editParams.id) : undefined;
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [categoriesInput, setCategoriesInput] = useState("");
  const [notifySubscribers, setNotifySubscribers] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const { data: existingPost } = useQuery<BlogPost>({
    queryKey: ["/api/blog-posts", postId],
    queryFn: async () => {
      const res = await fetch(`/api/blog-posts/${postId}`);
      if (!res.ok) throw new Error("Failed to fetch post");
      return res.json();
    },
    enabled: isEditing && !!postId,
  });

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setExcerpt(existingPost.excerpt);
      setContent(existingPost.content);
      setImageUrl(existingPost.imageUrl);
      setCategoriesInput(existingPost.categories.join(", "));
    }
  }, [existingPost]);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload-blog-image", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setImageUrl(data.url);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Could not upload the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const categories = categoriesInput
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      const payload = {
        title,
        excerpt,
        content,
        imageUrl,
        categories,
        ...(isEditing ? {} : { notifySubscribers }),
      };

      const res = isEditing
        ? await apiRequest("PUT", `/api/admin/blog-posts/${postId}`, payload)
        : await apiRequest("POST", "/api/admin/blog-posts", payload);

      if (!res.ok) throw new Error("Failed to save post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blog-posts"] });
      toast({
        title: isEditing ? "Post updated" : "Post published",
        description:
          !isEditing && notifySubscribers
            ? "Subscribers are being notified in the background."
            : undefined,
      });
      navigate("/admin/blog-posts");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <AdminLayout title={isEditing ? "Edit Post" : "New Post"}>
      <div className="max-w-3xl">
        <Link href="/admin/blog-posts">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Posts
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>{isEditing ? "Edit Post" : "New Post"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={2}
                  required
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="content">Content (Markdown)</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={14}
                  required
                  className="mt-2 font-mono text-sm"
                />
              </div>

              <div>
                <Label htmlFor="categories">Categories (comma-separated)</Label>
                <Input
                  id="categories"
                  value={categoriesInput}
                  onChange={(e) => setCategoriesInput(e.target.value)}
                  placeholder="Positivity, Science, Parenting"
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Cover Image</Label>
                <div className="mt-2 space-y-3">
                  {imageUrl && (
                    <img src={imageUrl} alt="Cover" className="w-full max-w-sm rounded-lg border" />
                  )}
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                    id="imageFileInput"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {isUploading ? "Uploading..." : imageUrl ? "Replace Image" : "Upload Image"}
                  </Button>
                </div>
              </div>

              {!isEditing && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="notify"
                    checked={notifySubscribers}
                    onCheckedChange={(checked) => setNotifySubscribers(!!checked)}
                  />
                  <Label htmlFor="notify" className="cursor-pointer">
                    Notify subscribers by email when this post is published
                  </Label>
                </div>
              )}

              <Button
                type="submit"
                disabled={saveMutation.isPending || !imageUrl}
                className="w-full"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveMutation.isPending ? "Saving..." : isEditing ? "Save Changes" : "Publish Post"}
              </Button>
              {!imageUrl && (
                <p className="text-xs text-muted-foreground text-center">
                  Upload a cover image before publishing.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default BlogPostEditor;
