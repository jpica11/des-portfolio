import express, { type Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { contactFormSchema } from "@shared/schema";
import { setupAuth, isAdmin } from "./auth";
import { setupChatServer } from "./chat";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Configure multer for file uploads
  const storage_multer = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const fieldname = req.body.type || 'profile';
      const filename = `${fieldname}-${Date.now()}${ext}`;
      cb(null, filename);
    }
  });

  const upload = multer({
    storage: storage_multer,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);
      
      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'));
      }
    }
  });

  // Serve uploaded files statically
  app.use('/uploads', express.static(uploadsDir));

  // Setup authentication
  setupAuth(app);
  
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

  // Contact form route
  app.post("/api/contact", async (req, res) => {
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
      
      res.status(201).json({ message: "Message sent successfully", id: entry.id });
    } catch (error) {
      console.error("Error processing contact form:", error);
      res.status(500).json({ message: "Failed to process contact form" });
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

  // Site settings routes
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

      // Delete old profile picture if it exists
      const currentProfilePicture = await storage.getSiteSetting('profile_picture_url');
      if (currentProfilePicture && currentProfilePicture.startsWith('/uploads/')) {
        const oldFilePath = path.join(process.cwd(), currentProfilePicture);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      // Save new profile picture URL
      const profilePictureUrl = `/uploads/${req.file.filename}`;
      await storage.setSiteSetting('profile_picture_url', profilePictureUrl);
      
      res.json({ 
        message: "Profile picture uploaded successfully",
        url: profilePictureUrl 
      });
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      res.status(500).json({ message: "Failed to upload profile picture" });
    }
  });

  // Delete profile picture endpoint
  app.delete("/api/profile-picture", isAdmin, async (req, res) => {
    try {
      const currentProfilePicture = await storage.getSiteSetting('profile_picture_url');
      if (currentProfilePicture && currentProfilePicture.startsWith('/uploads/')) {
        const filePath = path.join(process.cwd(), currentProfilePicture);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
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

      // Delete old banner image if it exists
      const currentBannerImage = await storage.getSiteSetting('banner_image_url');
      if (currentBannerImage && currentBannerImage.startsWith('/uploads/')) {
        const oldFilePath = path.join(process.cwd(), currentBannerImage);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }

      // Save new banner image URL
      const bannerImageUrl = `/uploads/${req.file.filename}`;
      await storage.setSiteSetting('banner_image_url', bannerImageUrl);
      
      res.json({ 
        message: "Banner image uploaded successfully",
        url: bannerImageUrl 
      });
    } catch (error) {
      console.error("Error uploading banner image:", error);
      res.status(500).json({ message: "Failed to upload banner image" });
    }
  });

  // Delete banner image endpoint
  app.delete("/api/banner-image", isAdmin, async (req, res) => {
    try {
      const currentBannerImage = await storage.getSiteSetting('banner_image_url');
      if (currentBannerImage && currentBannerImage.startsWith('/uploads/')) {
        const filePath = path.join(process.cwd(), currentBannerImage);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      
      await storage.setSiteSetting('banner_image_url', '');
      res.json({ message: "Banner image removed successfully" });
    } catch (error) {
      console.error("Error removing banner image:", error);
      res.status(500).json({ message: "Failed to remove banner image" });
    }
  });
  
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Set up WebSocket server for chat
  setupChatServer(app, httpServer);
  
  return httpServer;
}
