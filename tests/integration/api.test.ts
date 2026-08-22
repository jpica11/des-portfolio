/**
 * Integration Tests for API Endpoints
 *
 * Tests the API endpoints against a real PostgreSQL database.
 * Run with: npm run test:integration
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import {
  cleanupDatabase,
  seedTestData,
  closeDatabase,
  waitForApi,
  TestHttpClient,
  testDataFactory,
  TEST_API_URL,
  TestFixtures,
} from './setup';

let fixtures: TestFixtures;
let client: TestHttpClient;

describe('API Integration Tests', () => {
  beforeAll(async () => {
    // Wait for the API to be ready
    await waitForApi();

    // Clean up and seed the database
    await cleanupDatabase();
    fixtures = await seedTestData();

    // Create a fresh HTTP client
    client = new TestHttpClient(TEST_API_URL);
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(() => {
    // Clear cookies between tests to ensure clean session state
    client.clearCookies();
  });

  // =========================================================================
  // Publications Endpoints
  // =========================================================================
  describe('GET /api/publications', () => {
    it('should return a list of publications', async () => {
      const response = await client.get('/api/publications');
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThanOrEqual(2);

      // Check structure of first publication
      const pub = data[0];
      expect(pub).toHaveProperty('id');
      expect(pub).toHaveProperty('title');
      expect(pub).toHaveProperty('abstract');
      expect(pub).toHaveProperty('journal');
      expect(pub).toHaveProperty('year');
      expect(pub).toHaveProperty('authors');
      expect(pub).toHaveProperty('tags');
    });

    it('should return publications ordered by year (descending)', async () => {
      const response = await client.get('/api/publications');
      const data = await response.json();

      // Verify ordering
      for (let i = 1; i < data.length; i++) {
        expect(data[i - 1].year).toBeGreaterThanOrEqual(data[i].year);
      }
    });
  });

  describe('GET /api/publications/:id', () => {
    it('should return a single publication by ID', async () => {
      const pubId = fixtures.publications[0].id;
      const response = await client.get(`/api/publications/${pubId}`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.id).toBe(pubId);
      expect(data.title).toBe('Test Publication One');
    });

    it('should return 404 for non-existent publication', async () => {
      const response = await client.get('/api/publications/99999');
      expect(response.status).toBe(404);
    });

    it('should return 400 for invalid publication ID', async () => {
      const response = await client.get('/api/publications/invalid');
      expect(response.status).toBe(400);
    });
  });

  // =========================================================================
  // Blog Posts Endpoints
  // =========================================================================
  describe('GET /api/blog-posts', () => {
    it('should return a list of blog posts', async () => {
      const response = await client.get('/api/blog-posts');
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThanOrEqual(2);

      // Check structure of first blog post
      const post = data[0];
      expect(post).toHaveProperty('id');
      expect(post).toHaveProperty('title');
      expect(post).toHaveProperty('content');
      expect(post).toHaveProperty('excerpt');
      expect(post).toHaveProperty('date');
      expect(post).toHaveProperty('categories');
    });

    it('should return blog posts ordered by date (descending)', async () => {
      const response = await client.get('/api/blog-posts');
      const data = await response.json();

      // Verify ordering by date
      for (let i = 1; i < data.length; i++) {
        const prevDate = new Date(data[i - 1].date).getTime();
        const currDate = new Date(data[i].date).getTime();
        expect(prevDate).toBeGreaterThanOrEqual(currDate);
      }
    });
  });

  describe('GET /api/blog-posts/:id', () => {
    it('should return a single blog post by ID', async () => {
      const postId = fixtures.blogPosts[0].id;
      const response = await client.get(`/api/blog-posts/${postId}`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.id).toBe(postId);
      expect(data.title).toBe('Test Blog Post One');
    });

    it('should return 404 for non-existent blog post', async () => {
      const response = await client.get('/api/blog-posts/99999');
      expect(response.status).toBe(404);
    });

    it('should return 400 for invalid blog post ID', async () => {
      const response = await client.get('/api/blog-posts/invalid');
      expect(response.status).toBe(400);
    });
  });

  // =========================================================================
  // Contact Form Endpoints
  // =========================================================================
  describe('POST /api/contact', () => {
    it('should successfully submit a valid contact form', async () => {
      const contactData = testDataFactory.contactFormData();
      const response = await client.post('/api/contact', contactData);

      expect(response.status).toBe(201);

      const data = await response.json();
      expect(data.message).toBe('Message sent successfully');
      expect(data).toHaveProperty('id');
    });

    it('should reject contact form with missing name', async () => {
      const contactData = testDataFactory.contactFormData({ name: '' });
      const response = await client.post('/api/contact', contactData);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid form data');
    });

    it('should reject contact form with invalid email', async () => {
      const contactData = testDataFactory.contactFormData({ email: 'invalid-email' });
      const response = await client.post('/api/contact', contactData);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid form data');
    });

    it('should reject contact form with short subject', async () => {
      const contactData = testDataFactory.contactFormData({ subject: 'Hi' });
      const response = await client.post('/api/contact', contactData);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid form data');
    });

    it('should reject contact form with short message', async () => {
      const contactData = testDataFactory.contactFormData({ message: 'Short' });
      const response = await client.post('/api/contact', contactData);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid form data');
    });
  });

  // =========================================================================
  // Newsletter Subscription Endpoints
  // =========================================================================
  describe('POST /api/subscribe', () => {
    it('should successfully subscribe a new email', async () => {
      const subscribeData = testDataFactory.subscribeData();
      const response = await client.post('/api/subscribe', subscribeData);

      expect(response.status).toBe(201);

      const data = await response.json();
      expect(data.message).toBe('Thanks for subscribing!');
    });

    it('should reject subscription with invalid email format', async () => {
      const subscribeData = testDataFactory.subscribeData({ email: 'not-an-email' });
      const response = await client.post('/api/subscribe', subscribeData);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid email address');
    });

    it('should reject subscription with empty email', async () => {
      const response = await client.post('/api/subscribe', { email: '' });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toBe('Invalid email address');
    });

    it('should handle duplicate subscription gracefully', async () => {
      // Use the existing subscriber email from fixtures
      const subscribeData = { email: 'existing@test.com' };
      const response = await client.post('/api/subscribe', subscribeData);

      // Should return 200 (not 201) for existing subscriber
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.message).toBe('Thanks for subscribing!');
    });
  });

  // =========================================================================
  // Authentication Endpoints
  // =========================================================================
  describe('Authentication Flow', () => {
    describe('POST /api/login', () => {
      it('should successfully login with valid admin credentials', async () => {
        const loginData = {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        };
        const response = await client.post('/api/login', loginData);

        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.username).toBe('testadmin');
        expect(data.role).toBe('admin');
        // Password should not be returned
        expect(data.password).toBeUndefined();
      });

      it('should reject login with invalid password', async () => {
        const loginData = {
          username: fixtures.credentials.admin.username,
          password: 'WrongPassword123!',
        };
        const response = await client.post('/api/login', loginData);

        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.message).toBe('Invalid username or password');
      });

      it('should reject login with non-existent username', async () => {
        const loginData = {
          username: 'nonexistent',
          password: 'SomePassword123!',
        };
        const response = await client.post('/api/login', loginData);

        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.message).toBe('Invalid username or password');
      });

      it('should reject login with short username', async () => {
        const loginData = {
          username: 'ab',
          password: 'Password123!',
        };
        const response = await client.post('/api/login', loginData);

        expect(response.status).toBe(400);
      });

      it('should reject login with short password', async () => {
        const loginData = {
          username: 'testadmin',
          password: '12345',
        };
        const response = await client.post('/api/login', loginData);

        expect(response.status).toBe(400);
      });
    });

    describe('GET /api/user', () => {
      it('should return user info when authenticated', async () => {
        // First login
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        // Then check user
        const response = await client.get('/api/user');
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.username).toBe('testadmin');
        expect(data.role).toBe('admin');
        expect(data.password).toBeUndefined();
      });

      it('should return 401 when not authenticated', async () => {
        client.clearCookies();
        const response = await client.get('/api/user');

        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.message).toBe('Not authenticated');
      });
    });

    describe('POST /api/logout', () => {
      it('should successfully logout', async () => {
        // First login
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        // Then logout
        const response = await client.post('/api/logout');
        expect(response.status).toBe(200);

        // Verify user is logged out
        const userResponse = await client.get('/api/user');
        expect(userResponse.status).toBe(401);
      });
    });
  });

  // =========================================================================
  // Admin Routes (Protected)
  // =========================================================================
  describe('Admin Routes', () => {
    describe('GET /api/admin/subscribers', () => {
      it('should return subscribers when authenticated as admin', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.get('/api/admin/subscribers');
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThanOrEqual(1);

        // Check structure
        const subscriber = data[0];
        expect(subscriber).toHaveProperty('id');
        expect(subscriber).toHaveProperty('email');
        expect(subscriber).toHaveProperty('subscribedAt');
      });

      it('should return 401 when not authenticated', async () => {
        client.clearCookies();
        const response = await client.get('/api/admin/subscribers');

        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.message).toBe('Not authenticated');
      });

      it('should return 403 when authenticated as non-admin', async () => {
        // Login as regular user
        await client.post('/api/login', {
          username: fixtures.credentials.user.username,
          password: fixtures.credentials.user.password,
        });

        const response = await client.get('/api/admin/subscribers');
        expect(response.status).toBe(403);

        const data = await response.json();
        expect(data.message).toBe('Forbidden');
      });
    });

    describe('GET /api/admin/contact-entries', () => {
      it('should return contact entries when authenticated as admin', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.get('/api/admin/contact-entries');
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThanOrEqual(1);

        // Check structure
        const entry = data[0];
        expect(entry).toHaveProperty('id');
        expect(entry).toHaveProperty('name');
        expect(entry).toHaveProperty('email');
        expect(entry).toHaveProperty('subject');
        expect(entry).toHaveProperty('message');
        expect(entry).toHaveProperty('hasBeenRead');
      });

      it('should return 401 when not authenticated', async () => {
        client.clearCookies();
        const response = await client.get('/api/admin/contact-entries');

        expect(response.status).toBe(401);
      });
    });

    describe('DELETE /api/admin/subscribers/:id', () => {
      it('should delete a subscriber when authenticated as admin', async () => {
        // First, create a new subscriber to delete
        const subscribeData = testDataFactory.subscribeData();
        await client.post('/api/subscribe', subscribeData);

        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        // Get subscribers to find the new one
        const listResponse = await client.get('/api/admin/subscribers');
        const subscribers = await listResponse.json();
        const newSubscriber = subscribers.find(
          (s: { email: string }) => s.email === subscribeData.email.toLowerCase()
        );

        expect(newSubscriber).toBeDefined();

        // Delete the subscriber
        const deleteResponse = await client.delete(`/api/admin/subscribers/${newSubscriber.id}`);
        expect(deleteResponse.status).toBe(200);

        const data = await deleteResponse.json();
        expect(data.message).toBe('Subscriber removed');
      });

      it('should return 400 for invalid subscriber ID', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.delete('/api/admin/subscribers/invalid');
        expect(response.status).toBe(400);
      });
    });

    describe('PATCH /api/admin/contact-entries/:id/mark-read', () => {
      it('should mark a contact entry as read', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const entryId = fixtures.contactEntries[0].id;
        const response = await client.patch(`/api/admin/contact-entries/${entryId}/mark-read`);

        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.hasBeenRead).toBe(true);
      });

      it('should return 404 for non-existent entry', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.patch('/api/admin/contact-entries/99999/mark-read');
        expect(response.status).toBe(404);
      });
    });
  });

  // =========================================================================
  // Site Settings Endpoints
  // =========================================================================
  describe('Site Settings', () => {
    describe('GET /api/site-settings/:key', () => {
      it('should return null for non-existent setting', async () => {
        const response = await client.get('/api/site-settings/nonexistent_key');
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.key).toBe('nonexistent_key');
        expect(data.value).toBeNull();
      });
    });

    describe('POST /api/site-settings', () => {
      it('should set a site setting when authenticated as admin', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.post('/api/site-settings', {
          key: 'test_setting',
          value: 'test_value',
        });

        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.key).toBe('test_setting');
        expect(data.value).toBe('test_value');

        // Verify the setting was saved
        const getResponse = await client.get('/api/site-settings/test_setting');
        const getData = await getResponse.json();
        expect(getData.value).toBe('test_value');
      });

      it('should return 401 when not authenticated', async () => {
        client.clearCookies();
        const response = await client.post('/api/site-settings', {
          key: 'test_key',
          value: 'test_value',
        });

        expect(response.status).toBe(401);
      });

      it('should return 400 when key is missing', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await client.post('/api/site-settings', {
          value: 'test_value',
        });

        expect(response.status).toBe(400);
      });
    });
  });

  // =========================================================================
  // Page Content Endpoints
  // =========================================================================
  describe('Page Content', () => {
    describe('GET /api/page-content/:pageId', () => {
      it('should return default content for valid page ID', async () => {
        const response = await client.get('/api/page-content/home');
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('title');
        expect(data).toHaveProperty('content');
      });
    });

    describe('PUT /api/admin/page-content/:pageId', () => {
      it('should update page content when authenticated as admin', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const pageData = {
          title: 'Updated Home Page',
          subtitle: 'A new subtitle',
          content: 'Updated content for the home page.',
          metaDescription: 'Updated meta description',
          customFields: { key1: 'value1' },
        };

        // Need to use a custom fetch for PUT
        const response = await fetch(`${TEST_API_URL}/api/admin/page-content/home`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Cookie: Array.from((client as any).cookies.entries())
              .map(([name, value]: [string, string]) => `${name}=${value}`)
              .join('; '),
          },
          body: JSON.stringify(pageData),
        });

        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.message).toBe('Page content updated successfully');
      });

      it('should return 400 for invalid page ID', async () => {
        // Login as admin
        await client.post('/api/login', {
          username: fixtures.credentials.admin.username,
          password: fixtures.credentials.admin.password,
        });

        const response = await fetch(`${TEST_API_URL}/api/admin/page-content/invalid_page`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Cookie: Array.from((client as any).cookies.entries())
              .map(([name, value]: [string, string]) => `${name}=${value}`)
              .join('; '),
          },
          body: JSON.stringify({
            title: 'Test',
            content: 'Test content',
          }),
        });

        expect(response.status).toBe(400);
      });
    });
  });

  // =========================================================================
  // Achievements Endpoints
  // =========================================================================
  describe('GET /api/achievements', () => {
    it('should return an empty list when no achievements exist', async () => {
      const response = await client.get('/api/achievements');
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });
});
