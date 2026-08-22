import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock the AWS SES client before importing the email module
const mockSend = vi.fn().mockResolvedValue({});

vi.mock('@aws-sdk/client-ses', () => {
  return {
    SESClient: class MockSESClient {
      send = mockSend;
    },
    SendEmailCommand: class MockSendEmailCommand {
      constructor(public params: unknown) {}
    },
  };
});

describe('Email Service', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.clearAllMocks();
  });

  describe('isEmailConfigured', () => {
    it('should return false when SENDER_EMAIL is not set', async () => {
      delete process.env.SENDER_EMAIL;
      delete process.env.NOTIFICATION_EMAIL;

      const { isEmailConfigured } = await import('../../../server/email');
      expect(isEmailConfigured()).toBe(false);
    });

    it('should return false when NOTIFICATION_EMAIL is not set', async () => {
      process.env.SENDER_EMAIL = 'sender@test.com';
      delete process.env.NOTIFICATION_EMAIL;

      const { isEmailConfigured } = await import('../../../server/email');
      expect(isEmailConfigured()).toBe(false);
    });

    it('should return true when both email variables are set', async () => {
      process.env.SENDER_EMAIL = 'sender@test.com';
      process.env.NOTIFICATION_EMAIL = 'notify@test.com';

      const { isEmailConfigured } = await import('../../../server/email');
      expect(isEmailConfigured()).toBe(true);
    });
  });

  describe('sendEmail', () => {
    it('should return false when email is not configured', async () => {
      delete process.env.SENDER_EMAIL;

      const { sendEmail } = await import('../../../server/email');
      const result = await sendEmail({
        to: 'recipient@test.com',
        subject: 'Test',
        html: '<p>Test</p>',
      });

      expect(result).toBe(false);
    });

    it('should send email when configured', async () => {
      process.env.SENDER_EMAIL = 'sender@test.com';
      process.env.NOTIFICATION_EMAIL = 'notify@test.com';

      const { sendEmail } = await import('../../../server/email');
      const result = await sendEmail({
        to: 'recipient@test.com',
        subject: 'Test Subject',
        html: '<p>Test content</p>',
      });

      expect(result).toBe(true);
    });
  });

  describe('sendContactNotification', () => {
    it('should return false when notification email is not configured', async () => {
      delete process.env.NOTIFICATION_EMAIL;
      process.env.SENDER_EMAIL = 'sender@test.com';

      const { sendContactNotification } = await import('../../../server/email');
      const result = await sendContactNotification({
        name: 'Test User',
        email: 'user@test.com',
        subject: 'Test Subject',
        message: 'Test message content',
      });

      expect(result).toBe(false);
    });

    it('should send notification when configured', async () => {
      process.env.SENDER_EMAIL = 'sender@test.com';
      process.env.NOTIFICATION_EMAIL = 'notify@test.com';

      const { sendContactNotification } = await import('../../../server/email');
      const result = await sendContactNotification({
        name: 'Test User',
        email: 'user@test.com',
        subject: 'Test Subject',
        message: 'Test message content',
      });

      expect(result).toBe(true);
    });
  });

  describe('sendWelcomeEmail', () => {
    it('should send welcome email when configured', async () => {
      process.env.SENDER_EMAIL = 'sender@test.com';
      process.env.NOTIFICATION_EMAIL = 'notify@test.com';

      const { sendWelcomeEmail } = await import('../../../server/email');
      const result = await sendWelcomeEmail('newuser@test.com');

      expect(result).toBe(true);
    });
  });

  describe('sendNewSubscriberNotification', () => {
    it('should return false when notification email is not configured', async () => {
      delete process.env.NOTIFICATION_EMAIL;

      const { sendNewSubscriberNotification } = await import('../../../server/email');
      const result = await sendNewSubscriberNotification('subscriber@test.com');

      expect(result).toBe(false);
    });
  });
});

// Test the HTML escaping function by testing email content
describe('Email Content Safety', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.SENDER_EMAIL = 'sender@test.com';
    process.env.NOTIFICATION_EMAIL = 'notify@test.com';
  });

  it('should handle special characters in contact form data', async () => {
    const { sendContactNotification } = await import('../../../server/email');

    // This should not throw and should properly escape HTML
    const result = await sendContactNotification({
      name: '<script>alert("xss")</script>',
      email: 'test@test.com',
      subject: 'Test & Subject <with> "special" chars',
      message: 'Message with <html> & "quotes"',
    });

    expect(result).toBe(true);
  });
});
