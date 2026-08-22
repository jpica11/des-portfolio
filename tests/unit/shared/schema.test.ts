import { describe, it, expect } from 'vitest';
import { contactFormSchema, subscribeSchema, loginSchema, passwordChangeSchema } from '@shared/schema';

describe('Schema Validation', () => {
  describe('contactFormSchema', () => {
    it('should validate a valid contact form submission', () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Test Subject Here',
        message: 'This is a test message with enough characters.',
      };

      const result = contactFormSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject name that is too short', () => {
      const invalidData = {
        name: 'J',
        email: 'john@example.com',
        subject: 'Test Subject',
        message: 'This is a test message.',
      };

      const result = contactFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('name');
      }
    });

    it('should reject invalid email', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'not-an-email',
        subject: 'Test Subject',
        message: 'This is a test message.',
      };

      const result = contactFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('email');
      }
    });

    it('should reject subject that is too short', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Hi',
        message: 'This is a test message.',
      };

      const result = contactFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('subject');
      }
    });

    it('should reject message that is too short', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Test Subject Here',
        message: 'Short',
      };

      const result = contactFormSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('message');
      }
    });
  });

  describe('subscribeSchema', () => {
    it('should validate a valid email', () => {
      const validData = { email: 'subscriber@example.com' };
      const result = subscribeSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject an invalid email', () => {
      const invalidData = { email: 'not-an-email' };
      const result = subscribeSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject an empty email', () => {
      const invalidData = { email: '' };
      const result = subscribeSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should validate valid login credentials', () => {
      const validData = {
        username: 'testuser',
        password: 'password123',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject username that is too short', () => {
      const invalidData = {
        username: 'ab',
        password: 'password123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('username');
      }
    });

    it('should reject password that is too short', () => {
      const invalidData = {
        username: 'testuser',
        password: '12345',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('password');
      }
    });
  });

  describe('passwordChangeSchema', () => {
    it('should validate a valid password change', () => {
      const validData = {
        currentPassword: 'OldPass123',
        newPassword: 'NewPass456',
        confirmPassword: 'NewPass456',
      };

      const result = passwordChangeSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject when passwords do not match', () => {
      const invalidData = {
        currentPassword: 'OldPass123',
        newPassword: 'NewPass456',
        confirmPassword: 'DifferentPass789',
      };

      const result = passwordChangeSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject password without uppercase letter', () => {
      const invalidData = {
        currentPassword: 'oldpass123',
        newPassword: 'newpass456',
        confirmPassword: 'newpass456',
      };

      const result = passwordChangeSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject password without number', () => {
      const invalidData = {
        currentPassword: 'OldPassword',
        newPassword: 'NewPassword',
        confirmPassword: 'NewPassword',
      };

      const result = passwordChangeSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
