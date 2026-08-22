/**
 * Integration Test Setup
 *
 * Provides database connection, cleanup functions, and test fixtures
 * for integration testing against a real PostgreSQL database.
 */

import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { scrypt, randomBytes } from 'crypto';
import { promisify } from 'util';
import * as schema from '../../shared/schema';

const scryptAsync = promisify(scrypt);

// Database connection - uses TEST environment variables
const DATABASE_URL = process.env.DATABASE_URL || 'postgres://testuser:testpassword@localhost:5433/portfolio_test';
const TEST_API_URL = process.env.TEST_API_URL || 'http://localhost:5001';

export const testPool = new Pool({ connectionString: DATABASE_URL });
export const testDb = drizzle({ client: testPool, schema });

export { TEST_API_URL };

/**
 * Hash password using the same algorithm as the application
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString('hex')}.${salt}`;
}

/**
 * Clean up all test data from the database
 * Call this before each test suite to ensure a clean state
 */
export async function cleanupDatabase(): Promise<void> {
  // Delete in order to respect foreign key constraints
  await testDb.delete(schema.chatMessages);
  await testDb.delete(schema.contactForm);
  await testDb.delete(schema.subscribers);
  await testDb.delete(schema.blogPosts);
  await testDb.delete(schema.achievements);
  await testDb.delete(schema.publications);
  await testDb.delete(schema.pageContent);
  await testDb.delete(schema.siteSettings);
  await testDb.delete(schema.users);

  // Also clean up session table if it exists
  try {
    await testPool.query('DELETE FROM session');
  } catch (e) {
    // Session table might not exist yet
  }
}

/**
 * Seed test fixtures into the database
 */
export async function seedTestData(): Promise<TestFixtures> {
  // Create admin user
  const adminPassword = await hashPassword('Admin123!');
  const [adminUser] = await testDb.insert(schema.users).values({
    username: 'testadmin',
    password: adminPassword,
    role: 'admin',
    name: 'Test Administrator',
    email: 'admin@test.com',
    created_at: new Date(),
  }).returning();

  // Create regular user
  const userPassword = await hashPassword('User123!');
  const [regularUser] = await testDb.insert(schema.users).values({
    username: 'testuser',
    password: userPassword,
    role: 'user',
    name: 'Test User',
    email: 'user@test.com',
    created_at: new Date(),
  }).returning();

  // Create test publications
  const [publication1] = await testDb.insert(schema.publications).values({
    title: 'Test Publication One',
    abstract: 'This is the abstract for test publication one.',
    journal: 'Test Journal',
    volume: '1(1)',
    pages: '1-10',
    year: 2024,
    authors: 'Test Author A., Test Author B.',
    tags: ['testing', 'integration'],
    pdfUrl: 'https://example.com/test1.pdf',
    citationUrl: 'https://example.com/cite1',
    doiUrl: 'https://doi.org/10.1234/test1',
  }).returning();

  const [publication2] = await testDb.insert(schema.publications).values({
    title: 'Test Publication Two',
    abstract: 'This is the abstract for test publication two.',
    journal: 'Another Test Journal',
    volume: '2(3)',
    pages: '15-25',
    year: 2023,
    authors: 'Test Author C., Test Author D.',
    tags: ['research', 'testing'],
    pdfUrl: null,
    citationUrl: null,
    doiUrl: null,
  }).returning();

  // Create test blog posts
  const [blogPost1] = await testDb.insert(schema.blogPosts).values({
    title: 'Test Blog Post One',
    content: '# Test Blog Post\n\nThis is the content of the test blog post.',
    excerpt: 'This is a test blog post excerpt.',
    imageUrl: 'https://example.com/image1.jpg',
    date: new Date('2024-01-15'),
    categories: ['testing', 'development'],
  }).returning();

  const [blogPost2] = await testDb.insert(schema.blogPosts).values({
    title: 'Test Blog Post Two',
    content: '# Another Test Post\n\nMore content here.',
    excerpt: 'Another test excerpt.',
    imageUrl: 'https://example.com/image2.jpg',
    date: new Date('2024-02-20'),
    categories: ['updates', 'news'],
  }).returning();

  // Create test subscribers
  const [subscriber1] = await testDb.insert(schema.subscribers).values({
    email: 'existing@test.com',
    subscribedAt: new Date(),
    confirmed: true,
  }).returning();

  // Create test contact form entries
  const [contactEntry1] = await testDb.insert(schema.contactForm).values({
    name: 'Test Contact',
    email: 'contact@test.com',
    subject: 'Test Subject',
    message: 'This is a test message.',
    date: new Date(),
    hasBeenRead: false,
  }).returning();

  return {
    adminUser,
    regularUser,
    publications: [publication1, publication2],
    blogPosts: [blogPost1, blogPost2],
    subscribers: [subscriber1],
    contactEntries: [contactEntry1],
    credentials: {
      admin: { username: 'testadmin', password: 'Admin123!' },
      user: { username: 'testuser', password: 'User123!' },
    },
  };
}

/**
 * Close the database connection
 * Call this in afterAll() or when tests are complete
 */
export async function closeDatabase(): Promise<void> {
  await testPool.end();
}

/**
 * Wait for the API to be ready
 */
export async function waitForApi(maxAttempts = 30, delayMs = 1000): Promise<void> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(`${TEST_API_URL}/api/publications`);
      if (response.ok) {
        console.log(`API ready after ${attempt} attempts`);
        return;
      }
    } catch (e) {
      // API not ready yet
    }

    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  throw new Error(`API not ready after ${maxAttempts} attempts`);
}

// Type definitions for test fixtures
export interface TestFixtures {
  adminUser: typeof schema.users.$inferSelect;
  regularUser: typeof schema.users.$inferSelect;
  publications: (typeof schema.publications.$inferSelect)[];
  blogPosts: (typeof schema.blogPosts.$inferSelect)[];
  subscribers: (typeof schema.subscribers.$inferSelect)[];
  contactEntries: (typeof schema.contactForm.$inferSelect)[];
  credentials: {
    admin: { username: string; password: string };
    user: { username: string; password: string };
  };
}

/**
 * HTTP client helper with cookie management for session testing
 */
export class TestHttpClient {
  private cookies: Map<string, string> = new Map();

  constructor(private baseUrl: string = TEST_API_URL) {}

  async get(path: string): Promise<Response> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    this.extractCookies(response);
    return response;
  }

  async post(path: string, body?: unknown): Promise<Response> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: {
        ...this.getHeaders(),
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    this.extractCookies(response);
    return response;
  }

  async delete(path: string): Promise<Response> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    this.extractCookies(response);
    return response;
  }

  async patch(path: string, body?: unknown): Promise<Response> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'PATCH',
      headers: {
        ...this.getHeaders(),
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    this.extractCookies(response);
    return response;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    if (this.cookies.size > 0) {
      headers['Cookie'] = Array.from(this.cookies.entries())
        .map(([name, value]) => `${name}=${value}`)
        .join('; ');
    }
    return headers;
  }

  private extractCookies(response: Response): void {
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      // Parse all cookies from the Set-Cookie header
      const cookieStrings = setCookie.split(/,(?=[^;]+=[^;]+)/);
      for (const cookieStr of cookieStrings) {
        const match = cookieStr.trim().match(/^([^=]+)=([^;]*)/);
        if (match) {
          const [, name, value] = match;
          if (value) {
            this.cookies.set(name, value);
          } else {
            // Cookie being cleared
            this.cookies.delete(name);
          }
        }
      }
    }
  }

  clearCookies(): void {
    this.cookies.clear();
  }
}

/**
 * Test data factory functions
 */
export const testDataFactory = {
  /**
   * Generate a unique email for testing
   */
  uniqueEmail(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substring(7)}@test.com`;
  },

  /**
   * Generate valid contact form data
   */
  contactFormData(overrides: Partial<ContactFormInput> = {}): ContactFormInput {
    return {
      name: 'Test Person',
      email: this.uniqueEmail(),
      subject: 'Test Subject Matter',
      message: 'This is a test message that is long enough to pass validation.',
      ...overrides,
    };
  },

  /**
   * Generate valid subscribe data
   */
  subscribeData(overrides: Partial<SubscribeInput> = {}): SubscribeInput {
    return {
      email: this.uniqueEmail(),
      ...overrides,
    };
  },

  /**
   * Generate valid login data
   */
  loginData(overrides: Partial<LoginInput> = {}): LoginInput {
    return {
      username: 'testadmin',
      password: 'Admin123!',
      ...overrides,
    };
  },
};

// Input type definitions
interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface SubscribeInput {
  email: string;
}

interface LoginInput {
  username: string;
  password: string;
}
