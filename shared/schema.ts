import { pgTable, text, serial, integer, boolean, timestamp, varchar, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema with role field for admin access
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  name: text("name"),
  email: text("email"),
  profile_picture_url: text("profile_picture_url"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  last_login: timestamp("last_login"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  name: true,
  email: true,
  created_at: true,
  last_login: true,
});

export const loginSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(6, { message: "Current password must be at least 6 characters" }),
  newPassword: z.string().min(6, { message: "New password must be at least 6 characters" })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
      { message: "Password must contain at least one uppercase letter, one lowercase letter, and one number" }),
  confirmPassword: z.string().min(6, { message: "Confirm password must be at least 6 characters" }),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Publication schema
export const publications = pgTable("publications", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  abstract: text("abstract").notNull(),
  journal: text("journal").notNull(),
  volume: text("volume").notNull(),
  pages: text("pages").notNull(),
  year: integer("year").notNull(),
  authors: text("authors").notNull(),
  tags: text("tags").array().notNull(),
  pdfUrl: text("pdf_url"),
  citationUrl: text("citation_url"),
  doiUrl: text("doi_url"),
});

export const insertPublicationSchema = createInsertSchema(publications).omit({
  id: true,
});

export type InsertPublication = z.infer<typeof insertPublicationSchema>;
export type Publication = typeof publications.$inferSelect;

// Achievement schema
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  year: integer("year").notNull(),
  imageUrl: text("image_url").notNull(),
  highlight: text("highlight").notNull(),
  iconClass: text("icon_class").notNull(),
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

// Blog post schema
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt").notNull(),
  imageUrl: text("image_url").notNull(),
  date: timestamp("date").notNull(),
  categories: text("categories").array().notNull(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Contact form schema
export const contactForm = pgTable("contact_form", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  message: text("message").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  hasBeenRead: boolean("has_been_read").default(false).notNull(),
});

export const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }).max(100),
  email: z.string().email({ message: "Please enter a valid email address" }).max(100),
  subject: z.string().min(5, { message: "Subject must be at least 5 characters" }).max(200),
  message: z.string().min(10, { message: "Message must be at least 10 characters" }),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
export const insertContactFormSchema = createInsertSchema(contactForm).omit({ id: true, date: true, hasBeenRead: true });
export type InsertContactForm = z.infer<typeof insertContactFormSchema>;
export type ContactFormEntry = typeof contactForm.$inferSelect;

// Chat message schema for admin chat
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  username: varchar("username", { length: 100 }).notNull().default('Unknown'),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

// Site settings schema for profile picture and other site-wide settings
export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  setting_key: text("setting_key").notNull().unique(),
  setting_value: text("setting_value"),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSiteSettingSchema = createInsertSchema(siteSettings).omit({
  id: true,
  updated_at: true,
});

export type InsertSiteSetting = z.infer<typeof insertSiteSettingSchema>;
export type SiteSetting = typeof siteSettings.$inferSelect;

// Social media schema for customizable social links
export const socialMediaSchema = z.object({
  twitter: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().url().optional().or(z.literal("")),
  github: z.string().url().optional().or(z.literal("")),
  orcid: z.string().url().optional().or(z.literal("")),
  researchgate: z.string().url().optional().or(z.literal("")),
  googlescholar: z.string().url().optional().or(z.literal("")),
});

export type SocialMediaLinks = z.infer<typeof socialMediaSchema>;

// Page content schema for dynamic page management
export const pageContent = pgTable("page_content", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle").default(""),
  content: text("content").notNull(),
  metaDescription: text("meta_description").default(""),
  customFields: json("custom_fields").default({}),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPageContentSchema = createInsertSchema(pageContent).omit({
  updatedAt: true,
});

export type InsertPageContent = z.infer<typeof insertPageContentSchema>;
export type PageContent = typeof pageContent.$inferSelect;
