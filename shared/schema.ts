import { z } from "zod";

// ── User ────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  username: string;
  password: string;
  role: string;
  name: string | null;
  email: string | null;
  profile_picture_url: string | null;
  created_at: Date;
  last_login: Date | null;
}

export interface InsertUser {
  username: string;
  password: string;
  role?: string;
  name?: string | null;
  email?: string | null;
  created_at?: Date;
  last_login?: Date | null;
}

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

// ── Publication ─────────────────────────────────────────────────────────────

export interface Publication {
  id: number;
  title: string;
  abstract: string;
  journal: string;
  volume: string;
  pages: string;
  year: number;
  authors: string;
  tags: string[];
  pdfUrl: string | null;
  citationUrl: string | null;
  doiUrl: string | null;
}

export interface InsertPublication {
  title: string;
  abstract: string;
  journal: string;
  volume: string;
  pages: string;
  year: number;
  authors: string;
  tags: string[];
  pdfUrl?: string | null;
  citationUrl?: string | null;
  doiUrl?: string | null;
}

// ── Achievement ─────────────────────────────────────────────────────────────

export interface Achievement {
  id: number;
  title: string;
  description: string;
  year: number;
  imageUrl: string;
  highlight: string;
  iconClass: string;
}

export interface InsertAchievement {
  title: string;
  description: string;
  year: number;
  imageUrl: string;
  highlight: string;
  iconClass: string;
}

// ── Blog Post ───────────────────────────────────────────────────────────────

export interface BlogPost {
  id: number;
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  date: Date;
  categories: string[];
}

export interface InsertBlogPost {
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  date: Date;
  categories: string[];
}

// ── Resource ────────────────────────────────────────────────────────────────

export interface Resource {
  id: number;
  category: string;
  name: string;
  description: string;
  url: string;
  tags: string[];
}

export interface InsertResource {
  category: string;
  name: string;
  description: string;
  url: string;
  tags: string[];
}

// ── Contact Form ────────────────────────────────────────────────────────────

export interface ContactFormEntry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: Date;
  hasBeenRead: boolean;
}

export interface InsertContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const contactFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }).max(100),
  email: z.string().email({ message: "Please enter a valid email address" }).max(100),
  subject: z.string().min(5, { message: "Subject must be at least 5 characters" }).max(200),
  message: z.string().min(10, { message: "Message must be at least 10 characters" }),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// ── Subscriber ──────────────────────────────────────────────────────────────

export interface Subscriber {
  id: number;
  email: string;
  subscribedAt: Date;
  confirmed: boolean;
  unsubscribedAt: Date | null;
}

export interface InsertSubscriber {
  email: string;
}

export const subscribeSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }).max(255),
});

export type SubscribeData = z.infer<typeof subscribeSchema>;

// ── Chat Message ────────────────────────────────────────────────────────────

export interface ChatMessage {
  id: number;
  userId: number;
  username: string;
  message: string;
  timestamp: Date;
}

export interface InsertChatMessage {
  userId: number;
  username: string;
  message: string;
}

// ── Site Settings ───────────────────────────────────────────────────────────

export interface SiteSetting {
  id: number;
  setting_key: string;
  setting_value: string | null;
  updated_at: Date;
}

// ── Page Content ────────────────────────────────────────────────────────────

export interface PageContent {
  id: string;
  title: string;
  subtitle: string | null;
  content: string;
  metaDescription: string | null;
  customFields: Record<string, any>;
  updatedAt: Date;
}

export interface InsertPageContent {
  id: string;
  title: string;
  subtitle?: string;
  content: string;
  metaDescription?: string;
  customFields?: Record<string, any>;
}

// ── Social Media ────────────────────────────────────────────────────────────

export const socialMediaSchema = z.object({
  youtube: z.string().url().optional().or(z.literal("")),
  tiktok: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().url().optional().or(z.literal("")),
  instagram: z.string().url().optional().or(z.literal("")),
  facebook: z.string().url().optional().or(z.literal("")),
  github: z.string().url().optional().or(z.literal("")),
  orcid: z.string().url().optional().or(z.literal("")),
  researchgate: z.string().url().optional().or(z.literal("")),
  googlescholar: z.string().url().optional().or(z.literal("")),
});

export type SocialMediaLinks = z.infer<typeof socialMediaSchema>;
