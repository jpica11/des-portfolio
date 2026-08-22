import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

// Initialize SES client — uses AWS credentials from environment or IAM role
const ses = new SESClient({
  region: process.env.AWS_REGION || "us-east-1",
});

// Get email configuration from environment
const getSenderEmail = () => process.env.SENDER_EMAIL || "";
const getNotificationEmail = () => process.env.NOTIFICATION_EMAIL || "";

// Check if email is configured (in production)
export const isEmailConfigured = () => {
  return !!(getSenderEmail() && getNotificationEmail());
};

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

/**
 * Send an email via AWS SES
 * Returns true if sent successfully, false if email is not configured or sending failed
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  const senderEmail = getSenderEmail();

  if (!senderEmail) {
    console.log("[email] Email not configured, skipping send");
    return false;
  }

  const toAddresses = Array.isArray(options.to) ? options.to : [options.to];

  const command = new SendEmailCommand({
    Source: senderEmail,
    Destination: {
      ToAddresses: toAddresses,
    },
    Message: {
      Subject: {
        Data: options.subject,
        Charset: "UTF-8",
      },
      Body: {
        Html: {
          Data: options.html,
          Charset: "UTF-8",
        },
        ...(options.text && {
          Text: {
            Data: options.text,
            Charset: "UTF-8",
          },
        }),
      },
    },
  });

  try {
    await ses.send(command);
    console.log(`[email] Sent email to ${toAddresses.join(", ")}: ${options.subject}`);
    return true;
  } catch (error) {
    console.error("[email] Failed to send email:", error);
    return false;
  }
}

/**
 * Send contact form notification to admin
 */
export async function sendContactNotification(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const notificationEmail = getNotificationEmail();

  if (!notificationEmail) {
    console.log("[email] Notification email not configured, skipping contact notification");
    return false;
  }

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1f2e; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
        New Contact Form Submission
      </h2>

      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr>
          <td style="padding: 10px 0; color: #666; width: 100px;"><strong>From:</strong></td>
          <td style="padding: 10px 0;">${escapeHtml(data.name)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666;"><strong>Email:</strong></td>
          <td style="padding: 10px 0;">
            <a href="mailto:${escapeHtml(data.email)}" style="color: #f57c00;">${escapeHtml(data.email)}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666;"><strong>Subject:</strong></td>
          <td style="padding: 10px 0;">${escapeHtml(data.subject)}</td>
        </tr>
      </table>

      <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="color: #1a1f2e; margin-top: 0;">Message:</h3>
        <p style="color: #333; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(data.message)}</p>
      </div>

      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        This email was sent from your website contact form.
      </p>
    </div>
  `;

  const text = `
New Contact Form Submission

From: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

Message:
${data.message}
  `.trim();

  return sendEmail({
    to: notificationEmail,
    subject: `[Contact] ${data.subject}`,
    html,
    text,
  });
}

/**
 * Send welcome email to new subscriber
 */
export async function sendWelcomeEmail(email: string): Promise<boolean> {
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1f2e; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
        Welcome to Dr. Denny Eddie's Newsletter!
      </h2>

      <p style="color: #333; line-height: 1.6; font-size: 16px;">
        Thank you for subscribing! You'll now receive updates about new blog posts,
        publications, and other content from Dr. Denny Eddie.
      </p>

      <p style="color: #333; line-height: 1.6; font-size: 16px;">
        Stay tuned for inspiring stories about science, positivity, and overcoming challenges.
      </p>

      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        If you didn't subscribe to this newsletter, you can safely ignore this email.
      </p>
    </div>
  `;

  const text = `
Welcome to Dr. Denny Eddie's Newsletter!

Thank you for subscribing! You'll now receive updates about new blog posts,
publications, and other content from Dr. Denny Eddie.

Stay tuned for inspiring stories about science, positivity, and overcoming challenges.

If you didn't subscribe to this newsletter, you can safely ignore this email.
  `.trim();

  return sendEmail({
    to: email,
    subject: "Welcome to Dr. Denny Eddie's Newsletter",
    html,
    text,
  });
}

/**
 * Send notification to admin about new subscriber
 */
export async function sendNewSubscriberNotification(email: string): Promise<boolean> {
  const notificationEmail = getNotificationEmail();

  if (!notificationEmail) {
    return false;
  }

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1f2e; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
        New Newsletter Subscriber
      </h2>

      <p style="color: #333; line-height: 1.6; font-size: 16px;">
        A new visitor has subscribed to your newsletter:
      </p>

      <p style="background: #f8f9fa; padding: 15px; border-radius: 8px; font-size: 16px;">
        <a href="mailto:${escapeHtml(email)}" style="color: #f57c00;">${escapeHtml(email)}</a>
      </p>
    </div>
  `;

  return sendEmail({
    to: notificationEmail,
    subject: `[Newsletter] New subscriber: ${email}`,
    html,
  });
}

/**
 * Send a new-post notification to a batch of newsletter subscribers.
 * Sends one email per recipient (BCC-style fan-out) so subscriber
 * addresses are never exposed to each other.
 */
export async function sendNewPostNotification(
  post: { title: string; excerpt: string; id: number },
  subscriberEmails: string[]
): Promise<{ sent: number; failed: number }> {
  const siteUrl = process.env.SITE_URL || "https://drdennyeddie.com";
  const postUrl = `${siteUrl}/blog/${post.id}`;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1a1f2e; border-bottom: 2px solid #f57c00; padding-bottom: 10px;">
        New post from Dr. Denny Eddie
      </h2>
      <h3 style="color: #1a1f2e;">${escapeHtml(post.title)}</h3>
      <p style="color: #333; line-height: 1.6; font-size: 16px;">${escapeHtml(post.excerpt)}</p>
      <p style="margin-top: 24px;">
        <a href="${postUrl}" style="background: #f57c00; color: #fff; padding: 10px 20px; border-radius: 999px; text-decoration: none; display: inline-block;">
          Read the full post
        </a>
      </p>
      <p style="color: #999; font-size: 12px; margin-top: 30px;">
        You're receiving this because you subscribed to Dr. Denny Eddie's newsletter.
      </p>
    </div>
  `;

  const text = `New post from Dr. Denny Eddie\n\n${post.title}\n\n${post.excerpt}\n\nRead it here: ${postUrl}`;

  let sent = 0;
  let failed = 0;
  for (const email of subscriberEmails) {
    const ok = await sendEmail({
      to: email,
      subject: `New post: ${post.title}`,
      html,
      text,
    });
    if (ok) sent++;
    else failed++;
  }
  return { sent, failed };
}

// Helper to escape HTML entities
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}
