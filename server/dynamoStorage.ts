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
} from "@shared/schema";
import {
  ddb,
  TABLE_NAME,
  nextId,
  setCounter,
  queryByPk,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
} from "./dynamodb";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { IStorage } from "./storage";

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// ── DynamoDB Session Store ──────────────────────────────────────────────────

class DynamoSessionStore extends session.Store {
  private ttlSeconds: number;

  constructor(options: { ttl?: number } = {}) {
    super();
    this.ttlSeconds = options.ttl || 28800; // 8 hours
  }

  async get(sid: string, callback: (err?: any, session?: session.SessionData | null) => void) {
    try {
      const result = await ddb.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: { pk: "SESSION", sk: sid },
        })
      );
      if (!result.Item || (result.Item.expiresAt && result.Item.expiresAt < Math.floor(Date.now() / 1000))) {
        return callback(null, null);
      }
      callback(null, JSON.parse(result.Item.data as string));
    } catch (err) {
      callback(err);
    }
  }

  async set(sid: string, sessionData: session.SessionData, callback?: (err?: any) => void) {
    try {
      const expiresAt = Math.floor(Date.now() / 1000) + this.ttlSeconds;
      await ddb.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: {
            pk: "SESSION",
            sk: sid,
            data: JSON.stringify(sessionData),
            expiresAt,
          },
        })
      );
      callback?.();
    } catch (err) {
      callback?.(err);
    }
  }

  async destroy(sid: string, callback?: (err?: any) => void) {
    try {
      await ddb.send(
        new DeleteCommand({
          TableName: TABLE_NAME,
          Key: { pk: "SESSION", sk: sid },
        })
      );
      callback?.();
    } catch (err) {
      callback?.(err);
    }
  }
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function toDate(v: any): Date {
  if (v instanceof Date) return v;
  if (typeof v === "number") return new Date(v);
  if (typeof v === "string") return new Date(v);
  return new Date();
}

function toIso(d: Date | null | undefined): string | undefined {
  return d ? d.toISOString() : undefined;
}

function userFromItem(item: Record<string, any>): User {
  return {
    id: item.id,
    username: item.username,
    password: item.password,
    role: item.role || "user",
    name: item.name || null,
    email: item.email || null,
    profile_picture_url: item.profile_picture_url || null,
    created_at: toDate(item.created_at),
    last_login: item.last_login ? toDate(item.last_login) : null,
  };
}

function pubFromItem(item: Record<string, any>): Publication {
  return {
    id: item.id,
    title: item.title,
    abstract: item.abstract,
    journal: item.journal,
    volume: item.volume,
    pages: item.pages,
    year: item.year,
    authors: item.authors,
    tags: item.tags || [],
    pdfUrl: item.pdfUrl || null,
    citationUrl: item.citationUrl || null,
    doiUrl: item.doiUrl || null,
  };
}

function achievementFromItem(item: Record<string, any>): Achievement {
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    year: item.year,
    imageUrl: item.imageUrl,
    highlight: item.highlight,
    iconClass: item.iconClass,
  };
}

function blogFromItem(item: Record<string, any>): BlogPost {
  return {
    id: item.id,
    title: item.title,
    content: item.content,
    excerpt: item.excerpt,
    imageUrl: item.imageUrl,
    date: toDate(item.date),
    categories: item.categories || [],
  };
}

function resourceFromItem(item: Record<string, any>): Resource {
  return {
    id: item.id,
    category: item.category,
    name: item.name,
    description: item.description,
    url: item.url,
    tags: item.tags || [],
  };
}

function contactFromItem(item: Record<string, any>): ContactFormEntry {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    subject: item.subject,
    message: item.message,
    date: toDate(item.date),
    hasBeenRead: !!item.hasBeenRead,
  };
}

function subscriberFromItem(item: Record<string, any>): Subscriber {
  return {
    id: item.id,
    email: item.email,
    subscribedAt: toDate(item.subscribedAt),
    confirmed: !!item.confirmed,
    unsubscribedAt: item.unsubscribedAt ? toDate(item.unsubscribedAt) : null,
  };
}

function chatFromItem(item: Record<string, any>): ChatMessage {
  return {
    id: item.id,
    userId: item.userId,
    username: item.username || "Unknown",
    message: item.message,
    timestamp: toDate(item.timestamp),
  };
}

function pageFromItem(item: Record<string, any>): PageContent {
  return {
    id: item.sk || item.id,
    title: item.title,
    subtitle: item.subtitle || null,
    content: item.content,
    metaDescription: item.metaDescription || null,
    customFields: item.customFields || {},
    updatedAt: toDate(item.updatedAt),
  };
}

// ── DynamoDB Storage ────────────────────────────────────────────────────────

export class DynamoStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new DynamoSessionStore({ ttl: 28800 });
  }

  // ── Users ───────────────────────────────────────────────────────────────

  async getUser(id: number): Promise<User | undefined> {
    const result = await ddb.send(
      new GetCommand({
        TableName: TABLE_NAME,
        Key: { pk: "USER", sk: String(id) },
      })
    );
    return result.Item ? userFromItem(result.Item) : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await ddb.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: "gsi1",
        KeyConditionExpression: "gsi1pk = :pk AND gsi1sk = :sk",
        ExpressionAttributeValues: {
          ":pk": "USER_BY_USERNAME",
          ":sk": username,
        },
      })
    );
    if (!result.Items?.length) return undefined;
    return userFromItem(result.Items[0]);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = await nextId("USER");
    const now = new Date();
    const item = {
      pk: "USER",
      sk: String(id),
      gsi1pk: "USER_BY_USERNAME",
      gsi1sk: insertUser.username,
      id,
      username: insertUser.username,
      password: insertUser.password,
      role: insertUser.role || "user",
      name: insertUser.name || null,
      email: insertUser.email || null,
      profile_picture_url: null,
      created_at: (insertUser.created_at || now).toISOString(),
      last_login: toIso(insertUser.last_login || null),
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return userFromItem(item);
  }

  async updateUserPassword(id: number, newPassword: string): Promise<User | undefined> {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { pk: "USER", sk: String(id) },
        UpdateExpression: "SET password = :p",
        ExpressionAttributeValues: { ":p": newPassword },
      })
    );
    return this.getUser(id);
  }

  async updateUserLastLogin(id: number): Promise<User | undefined> {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { pk: "USER", sk: String(id) },
        UpdateExpression: "SET last_login = :t",
        ExpressionAttributeValues: { ":t": new Date().toISOString() },
      })
    );
    return this.getUser(id);
  }

  // ── Publications ────────────────────────────────────────────────────────

  async getPublications(): Promise<Publication[]> {
    const items = await queryByPk("PUB");
    return items.map(pubFromItem).sort((a, b) => b.year - a.year);
  }

  async getPublication(id: number): Promise<Publication | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "PUB", sk: String(id) } })
    );
    return result.Item ? pubFromItem(result.Item) : undefined;
  }

  async createPublication(insert: InsertPublication): Promise<Publication> {
    const id = await nextId("PUB");
    const item = { pk: "PUB", sk: String(id), id, ...insert };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return pubFromItem(item);
  }

  // ── Achievements ────────────────────────────────────────────────────────

  async getAchievements(): Promise<Achievement[]> {
    const items = await queryByPk("ACHIEVEMENT");
    return items.map(achievementFromItem).sort((a, b) => b.year - a.year);
  }

  async getAchievement(id: number): Promise<Achievement | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "ACHIEVEMENT", sk: String(id) } })
    );
    return result.Item ? achievementFromItem(result.Item) : undefined;
  }

  async createAchievement(insert: InsertAchievement): Promise<Achievement> {
    const id = await nextId("ACHIEVEMENT");
    const item = { pk: "ACHIEVEMENT", sk: String(id), id, ...insert };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return achievementFromItem(item);
  }

  // ── Blog Posts ──────────────────────────────────────────────────────────

  async getBlogPosts(): Promise<BlogPost[]> {
    const items = await queryByPk("BLOG");
    return items.map(blogFromItem).sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "BLOG", sk: String(id) } })
    );
    return result.Item ? blogFromItem(result.Item) : undefined;
  }

  async createBlogPost(insert: InsertBlogPost): Promise<BlogPost> {
    const id = await nextId("BLOG");
    const item = {
      pk: "BLOG",
      sk: String(id),
      id,
      ...insert,
      date: insert.date.toISOString(),
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return blogFromItem(item);
  }

  async updateBlogPost(id: number, update: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    const existing = await this.getBlogPost(id);
    if (!existing) return undefined;

    const item = {
      pk: "BLOG",
      sk: String(id),
      id,
      title: update.title ?? existing.title,
      content: update.content ?? existing.content,
      excerpt: update.excerpt ?? existing.excerpt,
      imageUrl: update.imageUrl ?? existing.imageUrl,
      categories: update.categories ?? existing.categories,
      date: (update.date ?? existing.date).toISOString(),
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return blogFromItem(item);
  }

  async deleteBlogPost(id: number): Promise<void> {
    await ddb.send(
      new DeleteCommand({ TableName: TABLE_NAME, Key: { pk: "BLOG", sk: String(id) } })
    );
  }

  // ── Resources ──────────────────────────────────────────────────────────

  async getResources(): Promise<Resource[]> {
    const items = await queryByPk("RESOURCE");
    return items.map(resourceFromItem).sort((a, b) => a.id - b.id);
  }

  async getResource(id: number): Promise<Resource | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "RESOURCE", sk: String(id) } })
    );
    return result.Item ? resourceFromItem(result.Item) : undefined;
  }

  async createResource(insert: InsertResource): Promise<Resource> {
    const id = await nextId("RESOURCE");
    const item = { pk: "RESOURCE", sk: String(id), id, ...insert };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return resourceFromItem(item);
  }

  async updateResource(id: number, update: Partial<InsertResource>): Promise<Resource | undefined> {
    const existing = await this.getResource(id);
    if (!existing) return undefined;

    const item = {
      pk: "RESOURCE",
      sk: String(id),
      id,
      category: update.category ?? existing.category,
      name: update.name ?? existing.name,
      description: update.description ?? existing.description,
      url: update.url ?? existing.url,
      tags: update.tags ?? existing.tags,
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return resourceFromItem(item);
  }

  async deleteResource(id: number): Promise<void> {
    await ddb.send(
      new DeleteCommand({ TableName: TABLE_NAME, Key: { pk: "RESOURCE", sk: String(id) } })
    );
  }

  // ── Contact Form ────────────────────────────────────────────────────────

  async getContactFormEntries(): Promise<ContactFormEntry[]> {
    const items = await queryByPk("CONTACT");
    return items.map(contactFromItem).sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getContactFormEntry(id: number): Promise<ContactFormEntry | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "CONTACT", sk: String(id) } })
    );
    return result.Item ? contactFromItem(result.Item) : undefined;
  }

  async createContactFormEntry(insert: InsertContactForm): Promise<ContactFormEntry> {
    const id = await nextId("CONTACT");
    const now = new Date();
    const item = {
      pk: "CONTACT",
      sk: String(id),
      id,
      ...insert,
      date: now.toISOString(),
      hasBeenRead: false,
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return contactFromItem(item);
  }

  async markContactFormEntryAsRead(id: number): Promise<ContactFormEntry | undefined> {
    await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { pk: "CONTACT", sk: String(id) },
        UpdateExpression: "SET hasBeenRead = :v",
        ExpressionAttributeValues: { ":v": true },
      })
    );
    return this.getContactFormEntry(id);
  }

  // ── Chat ────────────────────────────────────────────────────────────────

  async getChatMessages(): Promise<ChatMessage[]> {
    const items = await queryByPk("CHAT");
    return items.map(chatFromItem).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async createChatMessage(insert: InsertChatMessage): Promise<ChatMessage> {
    const id = await nextId("CHAT");
    const now = new Date();
    const item = {
      pk: "CHAT",
      sk: String(id),
      id,
      ...insert,
      timestamp: now.toISOString(),
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return chatFromItem(item);
  }

  // ── Site Settings ───────────────────────────────────────────────────────

  async getSiteSetting(key: string): Promise<string | null> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "SETTING", sk: key } })
    );
    return result.Item?.setting_value ?? null;
  }

  async setSiteSetting(key: string, value: string): Promise<void> {
    await ddb.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          pk: "SETTING",
          sk: key,
          setting_value: value,
          updated_at: new Date().toISOString(),
        },
      })
    );
  }

  // ── Page Content ────────────────────────────────────────────────────────

  async getPageContent(pageId: string): Promise<PageContent | undefined> {
    const result = await ddb.send(
      new GetCommand({ TableName: TABLE_NAME, Key: { pk: "PAGE", sk: pageId } })
    );
    return result.Item ? pageFromItem(result.Item) : undefined;
  }

  async setPageContent(pageId: string, content: InsertPageContent): Promise<PageContent> {
    const now = new Date();
    const item = {
      pk: "PAGE",
      sk: pageId,
      id: pageId,
      title: content.title,
      subtitle: content.subtitle || "",
      content: content.content,
      metaDescription: content.metaDescription || "",
      customFields: content.customFields || {},
      updatedAt: now.toISOString(),
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return pageFromItem(item);
  }

  // ── Subscribers ─────────────────────────────────────────────────────────

  async getSubscribers(): Promise<Subscriber[]> {
    const items = await queryByPk("SUBSCRIBER");
    return items.map(subscriberFromItem).sort((a, b) => b.subscribedAt.getTime() - a.subscribedAt.getTime());
  }

  async getSubscriberByEmail(email: string): Promise<Subscriber | undefined> {
    const result = await ddb.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        IndexName: "gsi1",
        KeyConditionExpression: "gsi1pk = :pk AND gsi1sk = :sk",
        ExpressionAttributeValues: {
          ":pk": "SUB_BY_EMAIL",
          ":sk": email.toLowerCase(),
        },
      })
    );
    if (!result.Items?.length) return undefined;
    return subscriberFromItem(result.Items[0]);
  }

  async createSubscriber(insert: InsertSubscriber): Promise<Subscriber> {
    const id = await nextId("SUBSCRIBER");
    const now = new Date();
    const item = {
      pk: "SUBSCRIBER",
      sk: String(id),
      gsi1pk: "SUB_BY_EMAIL",
      gsi1sk: insert.email.toLowerCase(),
      id,
      email: insert.email.toLowerCase(),
      subscribedAt: now.toISOString(),
      confirmed: true,
      unsubscribedAt: undefined,
    };
    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
    return subscriberFromItem(item);
  }

  async deleteSubscriber(id: number): Promise<void> {
    await ddb.send(
      new DeleteCommand({ TableName: TABLE_NAME, Key: { pk: "SUBSCRIBER", sk: String(id) } })
    );
  }

  // ── Admin Seeding ───────────────────────────────────────────────────────

  async seedAdminUsers(): Promise<void> {
    const items = await queryByPk("USER");
    const adminUsers = items.filter((u) => u.role === "admin");

    if (adminUsers.length > 0) {
      if (process.env.NODE_ENV !== "production" && process.env.ADMIN_PASSWORD) {
        const hashed = await hashPassword(process.env.ADMIN_PASSWORD);
        await ddb.send(
          new UpdateCommand({
            TableName: TABLE_NAME,
            Key: { pk: "USER", sk: String(adminUsers[0].id) },
            UpdateExpression: "SET password = :p",
            ExpressionAttributeValues: { ":p": hashed },
          })
        );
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

    await this.createUser({
      username: adminUsername,
      password: hashedPassword,
      role: "admin",
      name: "Administrator",
      email: adminEmail,
      created_at: new Date(),
    });

    await this.seedSampleData();
  }

  private async seedSampleData(): Promise<void> {
    const pubs = await queryByPk("PUB");
    if (pubs.length > 0) return;

    await this.createPublication({
      title: "Quantum Dot Integration for Next-Generation Computing Architecture",
      abstract: "The paper explores novel methods for integrating quantum dot technology into traditional computing architectures, demonstrating a 40% improvement in energy efficiency without compromising processing power.",
      journal: "Advanced Materials Science",
      volume: "45(3)",
      pages: "287-301",
      year: 2023,
      authors: "Szymanski D., Johnson R., Patel A., Zhang L.",
      tags: ["Quantum Computing", "Energy Efficiency", "Computer Architecture"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#",
    });

    await this.createPublication({
      title: "Novel Fabrication Methods for Thin-Film Semiconductors with Enhanced Flexibility",
      abstract: "This research presents innovative fabrication techniques for creating highly flexible thin-film semiconductors while maintaining excellent electrical properties, enabling applications in wearable technology.",
      journal: "Flexible Electronics",
      volume: "18(2)",
      pages: "152-168",
      year: 2022,
      authors: "Szymanski D., Chen H., Williams T.",
      tags: ["Flexible Electronics", "Fabrication Methods", "Thin-Film Technology"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#",
    });

    await this.createPublication({
      title: "Bio-Based Composite Materials as Sustainable Alternatives in Semiconductor Manufacturing",
      abstract: "The study investigates the potential of bio-based composite materials to replace traditional semiconductor components, reducing environmental impact while maintaining performance standards.",
      journal: "Sustainable Materials Research",
      volume: "12(4)",
      pages: "412-428",
      year: 2021,
      authors: "Szymanski D., Green M., Tanaka S., Patel A.",
      tags: ["Sustainable Materials", "Bio-composites", "Green Technology"],
      pdfUrl: "#",
      citationUrl: "#",
      doiUrl: "#",
    });

    await this.createAchievement({
      title: "Research Excellence Award",
      description: "Recognized for pioneering work in quantum dot semiconductor applications by the International Materials Research Society.",
      year: 2022,
      imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Top honor in the field of semiconductor research",
      iconClass: "fas fa-trophy",
    });

    await this.createAchievement({
      title: "NSF Research Grant",
      description: "Awarded a $2.5 million grant from the National Science Foundation for research on sustainable semiconductor materials.",
      year: 2021,
      imageUrl: "https://images.unsplash.com/photo-1529119513315-c7c361862fc7?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "Competitive grant with 5-year funding period",
      iconClass: "fas fa-medal",
    });

    await this.createAchievement({
      title: "Breakthrough Patent",
      description: "Patented novel thin-film fabrication technique that has been licensed to leading technology manufacturers.",
      year: 2020,
      imageUrl: "https://images.unsplash.com/photo-1569482025533-56ce2fc89c58?ixlib=rb-1.2.1&auto=format&fit=crop&w=600&q=80",
      highlight: "US Patent #10,823,579",
      iconClass: "fas fa-lightbulb",
    });

    await this.createBlogPost({
      title: "The Future of Semiconductor Technology: Trends and Predictions",
      content: `# The Future of Semiconductor Technology: Trends and Predictions\n\n## Introduction\n\nSemiconductor technology has been the driving force behind the digital revolution...`,
      excerpt: "An in-depth look at where semiconductor technology is heading in the next decade.",
      imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?ixlib=rb-1.2.1&auto=format&fit=crop&w=700&q=80",
      date: new Date("2023-05-15T00:00:00Z"),
      categories: ["Semiconductor Technology", "Future Trends", "Quantum Computing"],
    });
  }
}
