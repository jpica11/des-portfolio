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
  PageContent,
  InsertPageContent,
  Subscriber,
  InsertSubscriber,
  Resource,
  InsertResource,
  users,
  publications,
  achievements,
  blogPosts,
  contactForm,
  chatMessages,
  siteSettings,
  pageContent,
  subscribers
} from "@shared/schema";
import { db, sqlite } from "./db";
import { eq, desc } from "drizzle-orm";
import session from "express-session";
import createMemoryStore from "memorystore";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { IStorage } from "./storage";

const scryptAsync = promisify(scrypt);
const MemoryStore = createMemoryStore(session);

// Helper function to hash passwords
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

// Helper function to compare passwords
export async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Database storage implementation
export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });

    // Create tables and seed on startup
    this.initializeDatabase();
    this.seedAdminUsers().catch(console.error);
    this.seedDefaultContent().catch(console.error);
  }

  private initializeDatabase(): void {
    // Create tables if they don't exist — drizzle-kit push handles this in dev,
    // but for production SQLite we bootstrap inline.
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        name TEXT,
        email TEXT,
        profile_picture_url TEXT,
        created_at INTEGER NOT NULL,
        last_login INTEGER
      );
      CREATE TABLE IF NOT EXISTS publications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        abstract TEXT NOT NULL,
        journal TEXT NOT NULL,
        volume TEXT NOT NULL,
        pages TEXT NOT NULL,
        year INTEGER NOT NULL,
        authors TEXT NOT NULL,
        tags TEXT NOT NULL DEFAULT '[]',
        pdf_url TEXT,
        citation_url TEXT,
        doi_url TEXT
      );
      CREATE TABLE IF NOT EXISTS achievements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        year INTEGER NOT NULL,
        image_url TEXT NOT NULL,
        highlight TEXT NOT NULL,
        icon_class TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS blog_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        image_url TEXT NOT NULL,
        date INTEGER NOT NULL,
        categories TEXT NOT NULL DEFAULT '[]'
      );
      CREATE TABLE IF NOT EXISTS contact_form (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        date INTEGER NOT NULL,
        has_been_read INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS subscribers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        subscribed_at INTEGER NOT NULL,
        confirmed INTEGER NOT NULL DEFAULT 0,
        unsubscribed_at INTEGER
      );
      CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        username TEXT NOT NULL DEFAULT 'Unknown',
        message TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        setting_key TEXT NOT NULL UNIQUE,
        setting_value TEXT,
        updated_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS page_content (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        subtitle TEXT DEFAULT '',
        content TEXT NOT NULL,
        meta_description TEXT DEFAULT '',
        custom_fields TEXT DEFAULT '{}',
        updated_at INTEGER NOT NULL
      );
    `);
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserPassword(id: number, newPassword: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ password: newPassword })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserLastLogin(id: number): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ last_login: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Publication operations
  async getPublications(): Promise<Publication[]> {
    return db.select().from(publications).orderBy(desc(publications.year));
  }

  async getPublication(id: number): Promise<Publication | undefined> {
    const [publication] = await db.select().from(publications).where(eq(publications.id, id));
    return publication;
  }

  async createPublication(insertPublication: InsertPublication): Promise<Publication> {
    const [publication] = await db.insert(publications).values({
      ...insertPublication,
      tags: [...insertPublication.tags] as string[],
    }).returning();
    return publication;
  }

  // Achievement operations
  async getAchievements(): Promise<Achievement[]> {
    return db.select().from(achievements).orderBy(desc(achievements.year));
  }

  async getAchievement(id: number): Promise<Achievement | undefined> {
    const [achievement] = await db.select().from(achievements).where(eq(achievements.id, id));
    return achievement;
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db.insert(achievements).values(insertAchievement).returning();
    return achievement;
  }

  // Blog post operations
  async getBlogPosts(): Promise<BlogPost[]> {
    return db.select().from(blogPosts).orderBy(desc(blogPosts.date));
  }

  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    const [blogPost] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return blogPost;
  }

  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    const [blogPost] = await db.insert(blogPosts).values({
      ...insertBlogPost,
      categories: [...insertBlogPost.categories] as string[],
    }).returning();
    return blogPost;
  }

  // NOTE: DatabaseStorage is unused — DynamoStorage (server/dynamoStorage.ts)
  // is the active IStorage implementation (see server/storage.ts). These are
  // present only to satisfy the interface, not implemented against Postgres.
  async updateBlogPost(): Promise<BlogPost | undefined> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async deleteBlogPost(): Promise<void> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async getResources(): Promise<Resource[]> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async getResource(): Promise<Resource | undefined> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async createResource(): Promise<Resource> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async updateResource(): Promise<Resource | undefined> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  async deleteResource(): Promise<void> {
    throw new Error("DatabaseStorage is unused — see DynamoStorage");
  }

  // Contact form operations
  async getContactFormEntries(): Promise<ContactFormEntry[]> {
    return db.select().from(contactForm).orderBy(desc(contactForm.date));
  }

  async getContactFormEntry(id: number): Promise<ContactFormEntry | undefined> {
    const [entry] = await db.select().from(contactForm).where(eq(contactForm.id, id));
    return entry;
  }

  async createContactFormEntry(insertContactForm: InsertContactForm): Promise<ContactFormEntry> {
    const [entry] = await db
      .insert(contactForm)
      .values({
        ...insertContactForm,
        date: new Date(),
        hasBeenRead: false
      })
      .returning();
    return entry;
  }

  async markContactFormEntryAsRead(id: number): Promise<ContactFormEntry | undefined> {
    const [entry] = await db
      .update(contactForm)
      .set({ hasBeenRead: true })
      .where(eq(contactForm.id, id))
      .returning();
    return entry;
  }

  // Chat operations
  async getChatMessages(): Promise<ChatMessage[]> {
    return db.select().from(chatMessages).orderBy(desc(chatMessages.timestamp));
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [chatMessage] = await db
      .insert(chatMessages)
      .values({
        ...message,
        timestamp: new Date()
      })
      .returning();
    return chatMessage;
  }

  // Admin operations - create initial admin users
  async seedAdminUsers(): Promise<void> {
    const adminUsers = await db
      .select()
      .from(users)
      .where(eq(users.role, "admin"));

    if (adminUsers.length > 0) {
      if (process.env.NODE_ENV !== "production" && process.env.ADMIN_PASSWORD) {
        const hashedPassword = await hashPassword(process.env.ADMIN_PASSWORD);
        await db
          .update(users)
          .set({ password: hashedPassword })
          .where(eq(users.id, adminUsers[0].id));
      }
      return;
    }

    const adminUsername = process.env.ADMIN_USERNAME || "admin";
    const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";
    let adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      const crypto = await import("crypto");
      adminPassword = crypto.randomBytes(16).toString("hex");
      console.log("=".repeat(60));
      console.log("INITIAL ADMIN SETUP - CHANGE PASSWORD IMMEDIATELY");
      console.log(`Username: ${adminUsername}`);
      console.log(`Password: ${adminPassword}`);
      console.log("=".repeat(60));
    }

    const hashedPassword = await hashPassword(adminPassword);

    await db.insert(users).values({
      username: adminUsername,
      password: hashedPassword,
      role: "admin",
      name: "Administrator",
      email: adminEmail,
      created_at: new Date(),
    }).onConflictDoNothing();

    await this.seedSampleData();
  }

  private async seedSampleData(): Promise<void> {
    const publicationCount = await db.select().from(publications);
    if (publicationCount.length > 0) {
      return;
    }

    await db.insert(publications).values([
      {
        title: "Quantum Dot Integration for Next-Generation Computing Architecture",
        abstract: "The paper explores novel methods for integrating quantum dot technology into traditional computing architectures, demonstrating a 40% improvement in energy efficiency without compromising processing power.",
        journal: "Advanced Materials Science",
        volume: "45(3)",
        pages: "287-301",
        year: 2023,
        authors: "Szymanski D., Johnson R., Patel A., Zhang L.",
        tags: ["Quantum Computing", "Energy Efficiency", "Computer Architecture"] as string[],
        pdfUrl: "#",
        citationUrl: "#",
        doiUrl: "#"
      },
      {
        title: "Novel Fabrication Methods for Thin-Film Semiconductors with Enhanced Flexibility",
        abstract: "This research presents innovative fabrication techniques for creating highly flexible thin-film semiconductors while maintaining excellent electrical properties, enabling applications in wearable technology.",
        journal: "Flexible Electronics",
        volume: "18(2)",
        pages: "152-168",
        year: 2022,
        authors: "Szymanski D., Chen H., Williams T.",
        tags: ["Flexible Electronics", "Fabrication Methods", "Thin-Film Technology"] as string[],
        pdfUrl: "#",
        citationUrl: "#",
        doiUrl: "#"
      },
      {
        title: "Bio-Based Composite Materials as Sustainable Alternatives in Semiconductor Manufacturing",
        abstract: "The study investigates the potential of bio-based composite materials to replace traditional semiconductor components, reducing environmental impact while maintaining performance standards.",
        journal: "Sustainable Materials Research",
        volume: "12(4)",
        pages: "412-428",
        year: 2021,
        authors: "Szymanski D., Green M., Tanaka S., Patel A.",
        tags: ["Sustainable Materials", "Bio-composites", "Green Technology"] as string[],
        pdfUrl: "#",
        citationUrl: "#",
        doiUrl: "#"
      }
    ]);

    await db.insert(achievements).values([
      {
        title: "Research Excellence Award",
        description: "Recognized for pioneering work in quantum dot semiconductor applications by the International Materials Research Society.",
        year: 2022,
        imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
        highlight: "Top honor in the field of semiconductor research",
        iconClass: "fas fa-trophy"
      },
      {
        title: "NSF Research Grant",
        description: "Awarded a $2.5 million grant from the National Science Foundation for research on sustainable semiconductor materials.",
        year: 2021,
        imageUrl: "https://images.unsplash.com/photo-1529119513315-c7c361862fc7?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
        highlight: "Competitive grant with 5-year funding period",
        iconClass: "fas fa-medal"
      },
      {
        title: "Breakthrough Patent",
        description: "Patented novel thin-film fabrication technique that has been licensed to leading technology manufacturers.",
        year: 2020,
        imageUrl: "https://images.unsplash.com/photo-1569482025533-56ce2fc89c58?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
        highlight: "US Patent #10,823,579",
        iconClass: "fas fa-lightbulb"
      }
    ]);

    await db.insert(blogPosts).values([
      {
        title: "The Future of Semiconductor Technology: Trends and Predictions",
        content: `# The Future of Semiconductor Technology: Trends and Predictions

## Introduction

Semiconductor technology has been the driving force behind the digital revolution, enabling everything from smartphones to artificial intelligence. As we look to the future, several key trends are emerging that will shape the next decade of semiconductor development.

## Quantum Computing Integration

One of the most exciting frontiers is the integration of quantum computing principles with traditional semiconductor technology. Recent breakthroughs in stabilizing qubits at room temperature have opened new possibilities for hybrid quantum-classical computing architectures.

Our lab has been working on quantum dot applications that could serve as the bridge between these two computing paradigms. By manipulating semiconductor nanocrystals at the quantum level, we've demonstrated significant improvements in both processing capabilities and energy efficiency.

## Sustainable Materials

The environmental impact of semiconductor manufacturing can no longer be ignored. The industry is increasingly focused on developing eco-friendly alternatives to traditional materials and processes.

Our research into bio-based composite materials has shown promising results, with some compounds achieving 85% of the performance of traditional semiconductors while reducing carbon footprint by 60%. These materials are particularly suited for IoT devices and other applications where ultimate performance can be traded for sustainability.

## Conclusion

The semiconductor industry stands at a fascinating crossroads. The next decade will likely see a diversification of approaches rather than a single dominant technology. Companies and research institutions that can adapt to this changing landscape—incorporating quantum elements, sustainable materials, and novel architectures—will lead the next wave of innovation.`,
        excerpt: "An in-depth look at where semiconductor technology is heading in the next decade, including quantum computing integration, sustainable materials, and miniaturization challenges.",
        imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
        date: new Date("2023-05-15T00:00:00Z"),
        categories: ["Semiconductor Technology", "Future Trends", "Quantum Computing"] as string[]
      }
    ]);
  }

  // Site settings operations
  async getSiteSetting(key: string): Promise<string | null> {
    const [setting] = await db.select().from(siteSettings).where(eq(siteSettings.setting_key, key));
    return setting?.setting_value ?? null;
  }

  async setSiteSetting(key: string, value: string): Promise<void> {
    const existing = await db.select().from(siteSettings).where(eq(siteSettings.setting_key, key));
    if (existing.length > 0) {
      await db
        .update(siteSettings)
        .set({ setting_value: value, updated_at: new Date() })
        .where(eq(siteSettings.setting_key, key));
    } else {
      await db
        .insert(siteSettings)
        .values({ setting_key: key, setting_value: value });
    }
  }

  // Page content operations
  async getPageContent(pageId: string): Promise<PageContent | undefined> {
    try {
      const [content] = await db.select().from(pageContent).where(eq(pageContent.id, pageId));
      return content;
    } catch (error) {
      return undefined;
    }
  }

  async setPageContent(pageId: string, content: InsertPageContent): Promise<PageContent> {
    const existing = await this.getPageContent(pageId);
    if (existing) {
      const [updated] = await db
        .update(pageContent)
        .set({ ...content, updatedAt: new Date() })
        .where(eq(pageContent.id, pageId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(pageContent)
        .values({ ...content, id: pageId })
        .returning();
      return created;
    }
  }

  // Subscriber operations
  async getSubscribers(): Promise<Subscriber[]> {
    return db.select().from(subscribers).orderBy(desc(subscribers.subscribedAt));
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const [subscriber] = await db.select().from(subscribers).where(eq(subscribers.email, email.toLowerCase()));
    return subscriber;
  }

  async createSubscriber(insertSubscriber: InsertSubscriber): Promise<Subscriber> {
    const [subscriber] = await db
      .insert(subscribers)
      .values({
        ...insertSubscriber,
        email: insertSubscriber.email.toLowerCase(),
        subscribedAt: new Date(),
        confirmed: true
      })
      .returning();
    return subscriber;
  }

  async deleteSubscriber(id: number): Promise<void> {
    await db.delete(subscribers).where(eq(subscribers.id, id));
  }

  // Seed default page content
  private async seedDefaultContent(): Promise<void> {
    try {
      const homeContent = await this.getPageContent("home");
      if (homeContent) {
        return;
      }

      await this.setPageContent("home", {
        id: "home",
        title: "Welcome to Dennis Szymanski's Portfolio",
        subtitle: "Material Science Researcher & Semiconductor Specialist",
        content: `# Welcome to My Academic Portfolio

I am Dennis Szymanski, a Material Science researcher specializing in semiconductor development and nanoscience. This website showcases my academic work, research contributions, and professional insights.

## Research Focus
- Advanced semiconductor materials
- Nanoscale engineering
- Material characterization techniques
- Innovation in electronic materials

Explore my work through the various sections of this site, including my research publications, academic resources, and professional blog.`,
        metaDescription: "Dr. Dennis Szymanski's academic portfolio featuring material science research, semiconductor development, and nanoscience expertise.",
        customFields: {}
      });

    } catch (error) {
      console.error("Error seeding default content:", error);
    }
  }
}
