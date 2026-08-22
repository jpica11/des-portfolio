import express, { type Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { contactFormSchema, subscribeSchema } from "@shared/schema";
import { setupAuth, isAdmin, contactLimiter } from "./auth";
import { setupChatServer } from "./chat";
import { uploadFile, deleteFile, isManagedFile, isS3Enabled } from "./s3";
import {
  sendContactNotification,
  sendWelcomeEmail,
  sendNewSubscriberNotification,
  sendNewPostNotification,
  isEmailConfigured,
} from "./email";

export async function registerRoutes(app: Express): Promise<Server> {
  // In development, serve the local /uploads directory as static files.
  // In production, files are stored in S3 and served via CloudFront — no
  // local static middleware is needed.
  if (!isS3Enabled) {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    app.use('/uploads', express.static(uploadsDir));
  }

  // Use memory storage so multer hands us a Buffer we can forward to S3
  // (or write to disk via the s3 helper in dev mode).
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5 MB
    },
    fileFilter: (_req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimeOk = allowedTypes.test(file.mimetype);
      if (mimeOk && extOk) {
        cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'));
      }
    },
  });

  // Setup authentication
  setupAuth(app);

  // Health check endpoint for ALB/ECS
  app.get("/api/health", async (_req, res) => {
    try {
      // Verify database connectivity
      await storage.getSiteSetting("health_check");
      res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Health check failed:", errMsg);
      res.status(503).json({ status: "unhealthy", error: errMsg });
    }
  });

  // Publication routes
  app.get("/api/publications", async (req, res) => {
    try {
      const publications = await storage.getPublications();
      res.json(publications);
    } catch (error) {
      console.error("Error fetching publications:", error);
      res.status(500).json({ message: "Failed to fetch publications" });
    }
  });

  app.get("/api/publications/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid publication ID" });
      }
      
      const publication = await storage.getPublication(id);
      if (!publication) {
        return res.status(404).json({ message: "Publication not found" });
      }
      
      res.json(publication);
    } catch (error) {
      console.error("Error fetching publication:", error);
      res.status(500).json({ message: "Failed to fetch publication" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.get("/api/achievements/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid achievement ID" });
      }
      
      const achievement = await storage.getAchievement(id);
      if (!achievement) {
        return res.status(404).json({ message: "Achievement not found" });
      }
      
      res.json(achievement);
    } catch (error) {
      console.error("Error fetching achievement:", error);
      res.status(500).json({ message: "Failed to fetch achievement" });
    }
  });

  // Blog post routes
  app.get("/api/blog-posts", async (req, res) => {
    try {
      const blogPosts = await storage.getBlogPosts();
      res.json(blogPosts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.get("/api/blog-posts/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid blog post ID" });
      }
      
      const blogPost = await storage.getBlogPost(id);
      if (!blogPost) {
        return res.status(404).json({ message: "Blog post not found" });
      }
      
      res.json(blogPost);
    } catch (error) {
      console.error("Error fetching blog post:", error);
      res.status(500).json({ message: "Failed to fetch blog post" });
    }
  });

  // Blog post image upload (admin only)
  app.post("/api/upload-blog-image", isAdmin, upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
      const filename = `blog-${Date.now()}${ext}`;
      const imageUrl = await uploadFile(req.file.buffer, filename, req.file.mimetype);
      res.json({ url: imageUrl });
    } catch (error) {
      console.error("Error uploading blog image:", error);
      res.status(500).json({ message: "Failed to upload blog image" });
    }
  });

  // Blog post management (admin only)
  app.post("/api/admin/blog-posts", isAdmin, async (req, res) => {
    try {
      const { title, content, excerpt, imageUrl, date, categories, notifySubscribers } = req.body;
      if (!title || !content || !excerpt || !imageUrl) {
        return res.status(400).json({ message: "title, content, excerpt, and imageUrl are required" });
      }

      const blogPost = await storage.createBlogPost({
        title,
        content,
        excerpt,
        imageUrl,
        date: date ? new Date(date) : new Date(),
        categories: Array.isArray(categories) ? categories : [],
      });

      if (notifySubscribers) {
        (async () => {
          try {
            const subscribers = await storage.getSubscribers();
            const emails = subscribers.filter((s) => !s.unsubscribedAt).map((s) => s.email);
            if (emails.length > 0) {
              const result = await sendNewPostNotification(blogPost, emails);
              console.log(`[blog] Notified subscribers: ${result.sent} sent, ${result.failed} failed`);
            }
          } catch (err) {
            console.error("Failed to notify subscribers of new post:", err);
          }
        })();
      }

      res.status(201).json(blogPost);
    } catch (error) {
      console.error("Error creating blog post:", error);
      res.status(500).json({ message: "Failed to create blog post" });
    }
  });

  app.put("/api/admin/blog-posts/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid blog post ID" });
      }

      const { title, content, excerpt, imageUrl, date, categories } = req.body;
      const blogPost = await storage.updateBlogPost(id, {
        ...(title !== undefined && { title }),
        ...(content !== undefined && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(date !== undefined && { date: new Date(date) }),
        ...(categories !== undefined && { categories }),
      });

      if (!blogPost) {
        return res.status(404).json({ message: "Blog post not found" });
      }
      res.json(blogPost);
    } catch (error) {
      console.error("Error updating blog post:", error);
      res.status(500).json({ message: "Failed to update blog post" });
    }
  });

  app.delete("/api/admin/blog-posts/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid blog post ID" });
      }
      await storage.deleteBlogPost(id);
      res.json({ message: "Blog post deleted successfully" });
    } catch (error) {
      console.error("Error deleting blog post:", error);
      res.status(500).json({ message: "Failed to delete blog post" });
    }
  });

  // Resource routes
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getResources();
      res.json(resources);
    } catch (error) {
      console.error("Error fetching resources:", error);
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.post("/api/admin/resources", isAdmin, async (req, res) => {
    try {
      const { category, name, description, url, tags } = req.body;
      if (!category || !name || !description || !url) {
        return res.status(400).json({ message: "category, name, description, and url are required" });
      }
      const resource = await storage.createResource({
        category,
        name,
        description,
        url,
        tags: Array.isArray(tags) ? tags : [],
      });
      res.status(201).json(resource);
    } catch (error) {
      console.error("Error creating resource:", error);
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  app.put("/api/admin/resources/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid resource ID" });
      }
      const { category, name, description, url, tags } = req.body;
      const resource = await storage.updateResource(id, {
        ...(category !== undefined && { category }),
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(url !== undefined && { url }),
        ...(tags !== undefined && { tags }),
      });
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      console.error("Error updating resource:", error);
      res.status(500).json({ message: "Failed to update resource" });
    }
  });

  app.delete("/api/admin/resources/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid resource ID" });
      }
      await storage.deleteResource(id);
      res.json({ message: "Resource deleted successfully" });
    } catch (error) {
      console.error("Error deleting resource:", error);
      res.status(500).json({ message: "Failed to delete resource" });
    }
  });

  // Contact form route — rate limited to prevent spam
  app.post("/api/contact", contactLimiter, async (req, res) => {
    try {
      const validationResult = contactFormSchema.safeParse(req.body);

      if (!validationResult.success) {
        return res.status(400).json({
          message: "Invalid form data",
          errors: validationResult.error.errors
        });
      }

      const contactFormData = validationResult.data;
      const entry = await storage.createContactFormEntry({
        name: contactFormData.name,
        email: contactFormData.email,
        subject: contactFormData.subject,
        message: contactFormData.message
      });

      // Send email notification to admin (fire and forget)
      sendContactNotification(contactFormData).catch((err) =>
        console.error("Failed to send contact notification email:", err)
      );

      res.status(201).json({ message: "Message sent successfully", id: entry.id });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ message: "Failed to process contact form" });
    }
  });

  // Newsletter subscription endpoint
  app.post("/api/subscribe", contactLimiter, async (req, res) => {
    try {
      const validationResult = subscribeSchema.safeParse(req.body);

      if (!validationResult.success) {
        return res.status(400).json({
          message: "Invalid email address",
          errors: validationResult.error.errors
        });
      }

      const { email } = validationResult.data;

      // Check if already subscribed
      const existing = await storage.getSubscriberByEmail(email);
      if (existing) {
        // Don't reveal if email exists for privacy, just return success
        return res.status(200).json({ message: "Thanks for subscribing!" });
      }

      // Create new subscriber
      await storage.createSubscriber({ email });

      // Send welcome email to subscriber and notification to admin (fire and forget)
      sendWelcomeEmail(email).catch((err) =>
        console.error("Failed to send welcome email:", err)
      );
      sendNewSubscriberNotification(email).catch((err) =>
        console.error("Failed to send new subscriber notification:", err)
      );

      res.status(201).json({ message: "Thanks for subscribing!" });
    } catch (error) {
      console.error("Error processing subscription:", error);
      res.status(500).json({ message: "Failed to process subscription" });
    }
  });

  // Admin subscribers endpoint
  app.get("/api/admin/subscribers", isAdmin, async (req, res) => {
    try {
      const subscribers = await storage.getSubscribers();
      res.json(subscribers);
    } catch (error) {
      console.error("Error fetching subscribers:", error);
      res.status(500).json({ message: "Failed to fetch subscribers" });
    }
  });

  app.delete("/api/admin/subscribers/:id", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid subscriber ID" });
      }

      await storage.deleteSubscriber(id);
      res.json({ message: "Subscriber removed" });
    } catch (error) {
      console.error("Error deleting subscriber:", error);
      res.status(500).json({ message: "Failed to delete subscriber" });
    }
  });

  // Admin-only routes
  app.get("/api/admin/contact-entries", isAdmin, async (req, res) => {
    try {
      const entries = await storage.getContactFormEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching contact entries:", error);
      res.status(500).json({ message: "Failed to fetch contact entries" });
    }
  });
  
  app.patch("/api/admin/contact-entries/:id/mark-read", isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid entry ID" });
      }
      
      const entry = await storage.markContactFormEntryAsRead(id);
      if (!entry) {
        return res.status(404).json({ message: "Entry not found" });
      }
      
      res.json(entry);
    } catch (error) {
      console.error("Error marking entry as read:", error);
      res.status(500).json({ message: "Failed to mark entry as read" });
    }
  });

  // Site settings routes — specific named keys must come BEFORE the wildcard :key route.

  // Social media settings — registered before the generic wildcard route.
  app.put("/api/site-settings/social_media_links", isAdmin, async (req, res) => {
    try {
      const { setting_value } = req.body;
      if (!setting_value) {
        return res.status(400).json({ message: "setting_value is required" });
      }
      await storage.setSiteSetting("social_media_links", setting_value);
      res.json({ message: "Social media links updated successfully" });
    } catch (error) {
      console.error("Error updating social media links:", error);
      res.status(500).json({ message: "Failed to update social media links" });
    }
  });

  // Generic site settings GET — catches all other keys including social_media_links reads.
  app.get("/api/site-settings/:key", async (req, res) => {
    try {
      const value = await storage.getSiteSetting(req.params.key);
      res.json({ key: req.params.key, value });
    } catch (error) {
      console.error("Error fetching site setting:", error);
      res.status(500).json({ message: "Failed to fetch site setting" });
    }
  });

  app.post("/api/site-settings", isAdmin, async (req, res) => {
    try {
      const { key, value } = req.body;
      if (!key || value === undefined) {
        return res.status(400).json({ message: "Key and value are required" });
      }
      await storage.setSiteSetting(key, value);
      res.json({ key, value });
    } catch (error) {
      console.error("Error setting site setting:", error);
      res.status(500).json({ message: "Failed to set site setting" });
    }
  });

  // Profile picture upload endpoint
  app.post("/api/upload-profile-picture", isAdmin, upload.single('profilePicture'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Delete the old profile picture if one exists
      const currentValue = await storage.getSiteSetting('profile_picture_url');
      if (currentValue && isManagedFile(currentValue)) {
        await deleteFile(currentValue).catch(console.error);
      }

      // Build a deterministic filename and upload
      const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
      const filename = `profile-${Date.now()}${ext}`;
      const profilePictureUrl = await uploadFile(req.file.buffer, filename, req.file.mimetype);

      await storage.setSiteSetting('profile_picture_url', profilePictureUrl);

      res.json({
        message: "Profile picture uploaded successfully",
        url: profilePictureUrl,
      });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      res.status(500).json({ message: "Failed to upload profile picture" });
    }
  });

  // Delete profile picture endpoint
  app.delete("/api/profile-picture", isAdmin, async (req, res) => {
    try {
      const currentValue = await storage.getSiteSetting('profile_picture_url');
      if (currentValue && isManagedFile(currentValue)) {
        await deleteFile(currentValue).catch(console.error);
      }
      await storage.setSiteSetting('profile_picture_url', '');
      res.json({ message: "Profile picture removed successfully" });
    } catch (error) {
      console.error("Error removing profile picture:", error);
      res.status(500).json({ message: "Failed to remove profile picture" });
    }
  });

  // Banner image upload endpoint
  app.post("/api/upload-banner-image", isAdmin, upload.single('bannerImage'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Delete the old banner image if one exists
      const currentValue = await storage.getSiteSetting('banner_image_url');
      if (currentValue && isManagedFile(currentValue)) {
        await deleteFile(currentValue).catch(console.error);
      }

      // Build a deterministic filename and upload
      const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
      const filename = `banner-${Date.now()}${ext}`;
      const bannerImageUrl = await uploadFile(req.file.buffer, filename, req.file.mimetype);

      await storage.setSiteSetting('banner_image_url', bannerImageUrl);

      res.json({
        message: "Banner image uploaded successfully",
        url: bannerImageUrl,
      });
    } catch (error) {
      console.error("Error uploading banner image:", error);
      res.status(500).json({ message: "Failed to upload banner image" });
    }
  });

  // Delete banner image endpoint
  app.delete("/api/banner-image", isAdmin, async (req, res) => {
    try {
      const currentValue = await storage.getSiteSetting('banner_image_url');
      if (currentValue && isManagedFile(currentValue)) {
        await deleteFile(currentValue).catch(console.error);
      }
      await storage.setSiteSetting('banner_image_url', '');
      res.json({ message: "Banner image removed successfully" });
    } catch (error) {
      console.error("Error removing banner image:", error);
      res.status(500).json({ message: "Failed to remove banner image" });
    }
  });

  // Public page content endpoints (no authentication required)
  app.get("/api/page-content/:pageId", async (req, res) => {
    try {
      const { pageId } = req.params;
      const pageContent = await storage.getPageContent(pageId);
      
      if (!pageContent) {
        // Return default content structure for the page
        const defaultContent = {
          id: pageId,
          title: getDefaultPageTitle(pageId),
          subtitle: "",
          content: getDefaultPageContent(pageId),
          metaDescription: "",
          customFields: {},
          updatedAt: new Date().toISOString()
        };
        return res.json(defaultContent);
      }
      
      res.json(pageContent);
    } catch (error) {
      console.error("Error fetching page content:", error);
      res.status(500).json({ message: "Failed to fetch page content" });
    }
  });

  // Page content management endpoints (admin only)
  app.get("/api/admin/page-content/:pageId", isAdmin, async (req, res) => {
    try {
      const { pageId } = req.params;
      const pageContent = await storage.getPageContent(pageId);
      
      if (!pageContent) {
        // Return default content structure for the page
        const defaultContent = {
          id: pageId,
          title: getDefaultPageTitle(pageId),
          subtitle: "",
          content: getDefaultPageContent(pageId),
          metaDescription: "",
          customFields: {},
          updatedAt: new Date().toISOString()
        };
        return res.json(defaultContent);
      }
      
      res.json(pageContent);
    } catch (error) {
      console.error("Error fetching page content:", error);
      res.status(500).json({ message: "Failed to fetch page content" });
    }
  });

  app.put("/api/admin/page-content/:pageId", isAdmin, async (req, res) => {
    try {
      const { pageId } = req.params;

      // Whitelist allowed page IDs to prevent arbitrary key injection
      const allowedPages = ["home", "about", "blog", "resources", "contact"];
      if (!allowedPages.includes(pageId)) {
        return res.status(400).json({ message: "Invalid page ID" });
      }

      const { title, subtitle, content, metaDescription, customFields } = req.body;

      if (!title || typeof title !== "string") {
        return res.status(400).json({ message: "title is required" });
      }
      if (!content || typeof content !== "string") {
        return res.status(400).json({ message: "content is required" });
      }
      
      const pageContent = {
        id: pageId,
        title,
        subtitle,
        content,
        metaDescription,
        customFields: customFields || {},
        updatedAt: new Date().toISOString()
      };
      
      await storage.setPageContent(pageId, pageContent);
      res.json({ message: "Page content updated successfully", pageContent });
    } catch (error) {
      console.error("Error updating page content:", error);
      res.status(500).json({ message: "Failed to update page content" });
    }
  });

  function getDefaultPageTitle(pageId: string): string {
    const titles = {
      home: "Welcome to Dr. Denny Eddie's Portfolio",
      about: "About Dr. Denny Eddie",
      blog: "The Blog",
      resources: "Resources",
      contact: "Connect",
    };
    return titles[pageId as keyof typeof titles] || "Page";
  }

  function getDefaultPageContent(pageId: string): string {
    const content = {
      home: `# Welcome to Dr. Denny Eddie's Portfolio

Dr. Denny Eddie is a materials scientist, published children's author, and positivity advocate who turned overcoming a stutter into a platform for helping others find their voice.

Explore the site to read the blog, learn more on the About page, browse curated resources, or get in touch.`,

      about: `# About Dr. Denny Eddie

Scientist. Author. Storyteller. Advocate.

Dr. Denny Eddie holds a PhD in Materials Science and has spent years at the intersection of rigorous research and human storytelling. Growing up with a stutter, he learned early that the path to confidence isn't silence — it's speaking anyway, a lesson that became the foundation for his books, blog posts, and content.`,

      blog: `# The Blog

Stories about science, positivity, and finding your voice.`,

      resources: `# Resources

A curated collection of links and tools, organized by topic.`,
    };

    return content[pageId as keyof typeof content] || "# Page Content\n\nAdd your content here.";
  }
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Set up WebSocket server for chat
  setupChatServer(app, httpServer);
  
  return httpServer;
}
