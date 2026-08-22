import {
  User,
  InsertUser,
  Publication,
  InsertPublication,
  Achievement,
  InsertAchievement,
  BlogPost,
  InsertBlogPost,
  ContactFormEntry,
  InsertContactForm,
  ChatMessage,
  InsertChatMessage,
  Subscriber,
  InsertSubscriber,
  Resource,
  InsertResource,
} from "@shared/schema";
import session from "express-session";

export interface IStorage {
  sessionStore: session.Store;

  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPassword?(id: number, newPassword: string): Promise<User | undefined>;
  updateUserLastLogin?(id: number): Promise<User | undefined>;

  getPublications(): Promise<Publication[]>;
  getPublication(id: number): Promise<Publication | undefined>;
  createPublication(publication: InsertPublication): Promise<Publication>;

  getAchievements(): Promise<Achievement[]>;
  getAchievement(id: number): Promise<Achievement | undefined>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  getBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, blogPost: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: number): Promise<void>;

  getResources(): Promise<Resource[]>;
  getResource(id: number): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: number, resource: Partial<InsertResource>): Promise<Resource | undefined>;
  deleteResource(id: number): Promise<void>;

  getContactFormEntries(): Promise<ContactFormEntry[]>;
  getContactFormEntry(id: number): Promise<ContactFormEntry | undefined>;
  createContactFormEntry(contactForm: InsertContactForm): Promise<ContactFormEntry>;
  markContactFormEntryAsRead(id: number): Promise<ContactFormEntry | undefined>;

  getChatMessages?(): Promise<ChatMessage[]>;
  createChatMessage?(message: InsertChatMessage): Promise<ChatMessage>;

  seedAdminUsers?(): Promise<void>;

  getSiteSetting(key: string): Promise<string | null>;
  setSiteSetting(key: string, value: string): Promise<void | any>;

  getPageContent(pageId: string): Promise<any | null>;
  setPageContent(pageId: string, content: any): Promise<any>;

  getSubscribers(): Promise<Subscriber[]>;
  getSubscriberByEmail(email: string): Promise<Subscriber | undefined>;
  createSubscriber(subscriber: InsertSubscriber): Promise<Subscriber>;
  deleteSubscriber(id: number): Promise<void>;
}

import { DynamoStorage } from "./dynamoStorage";

export const storage: IStorage = new DynamoStorage();
