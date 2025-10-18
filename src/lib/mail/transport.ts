/**
 * Mail transport layer with Resend
 * Abstracted to allow easy switching to other providers (SendGrid, AWS SES, etc.)
 */

import {
  generateUserAutoReply,
  generateAdminNotification,
  type UserAutoReplyData,
  type AdminNotificationData
} from './templates';

// Configuration constants
const EMAIL_TIMEOUT_MS = 10000; // 10 seconds
const MAX_SEND_ATTEMPTS = 2;

/**
 * Email send result
 */
export type EmailResult = {
  success: boolean;
  messageId?: string;
  error?: string;
};

/**
 * Email provider interface
 */
interface EmailProvider {
  send(params: {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<EmailResult>;
}

/**
 * Resend email provider implementation
 */
class ResendProvider implements EmailProvider {
  private apiKey: string;
  private baseUrl = 'https://api.resend.com/emails';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async send(params: {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  }): Promise<EmailResult> {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: params.from,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('[Mail] Resend API error:', {
          status: response.status,
          data,
        });
        return {
          success: false,
          error: data.message || 'Failed to send email',
        };
      }

      return {
        success: true,
        messageId: data.id,
      };
    } catch (error) {
      console.error('[Mail] Resend network error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }
}

/**
 * Get email provider instance
 */
function getEmailProvider(): EmailProvider {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }

  // In the future, you can switch providers based on environment variable
  // const provider = process.env.MAIL_PROVIDER || 'resend';
  // if (provider === 'sendgrid') return new SendGridProvider(apiKey);
  // if (provider === 'ses') return new SESProvider(apiKey);

  return new ResendProvider(apiKey);
}

/**
 * Get mail configuration from environment variables
 */
function getMailConfig() {
  const from = process.env.MAIL_FROM || 'Qualia <noreply@qualia-learning.org>';
  const adminTo = process.env.MAIL_TO_ADMIN || 'qualia.sikaku@gmail.com';

  return { from, adminTo };
}

/**
 * Send auto-reply email to user
 */
export async function sendUserAutoReply(data: UserAutoReplyData): Promise<EmailResult> {
  const startTime = Date.now();
  const provider = getEmailProvider();
  const { from } = getMailConfig();
  const template = generateUserAutoReply(data);

  console.log('[Mail] Sending user auto-reply:', {
    to: data.email,
    ticketId: data.ticketId,
    timestamp: new Date().toISOString(),
  });

  let result: EmailResult;
  let attempt = 0;

  // Retry once on timeout/network error
  while (attempt < MAX_SEND_ATTEMPTS) {
    attempt++;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);

      result = await provider.send({
        from,
        to: data.email,
        subject: template.subject,
        text: template.text,
        html: template.html,
      });

      clearTimeout(timeoutId);

      if (result.success) {
        break;
      }

      // Don't retry on non-timeout errors
      if (result.error && !result.error.includes('timeout')) {
        break;
      }
    } catch (error) {
      console.error(`[Mail] Send attempt ${attempt}/${MAX_SEND_ATTEMPTS} failed:`, error);
      if (attempt >= MAX_SEND_ATTEMPTS) {
        result = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
      // Continue to retry
    }
  }

  const duration = Date.now() - startTime;

  // Audit log
  console.log(JSON.stringify({
    event: 'email_sent',
    type: 'user_auto_reply',
    status: result!.success ? 'success' : 'failed',
    to: data.email,
    ticketId: data.ticketId,
    messageId: result!.messageId,
    error: result!.error,
    duration,
    attempts: attempt,
    timestamp: new Date().toISOString(),
  }));

  return result!;
}

/**
 * Send notification email to admin
 */
export async function sendAdminNotification(data: AdminNotificationData): Promise<EmailResult> {
  const startTime = Date.now();
  const provider = getEmailProvider();
  const { from, adminTo } = getMailConfig();
  const template = generateAdminNotification(data);

  console.log('[Mail] Sending admin notification:', {
    to: adminTo,
    ticketId: data.ticketId,
    from: data.email,
    timestamp: new Date().toISOString(),
  });

  let result: EmailResult;
  let attempt = 0;

  // Retry once on timeout/network error
  while (attempt < MAX_SEND_ATTEMPTS) {
    attempt++;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), EMAIL_TIMEOUT_MS);

      result = await provider.send({
        from,
        to: adminTo,
        subject: template.subject,
        text: template.text,
        html: template.html,
      });

      clearTimeout(timeoutId);

      if (result.success) {
        break;
      }

      // Don't retry on non-timeout errors
      if (result.error && !result.error.includes('timeout')) {
        break;
      }
    } catch (error) {
      console.error(`[Mail] Send attempt ${attempt}/${MAX_SEND_ATTEMPTS} failed:`, error);
      if (attempt >= MAX_SEND_ATTEMPTS) {
        result = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
      // Continue to retry
    }
  }

  const duration = Date.now() - startTime;

  // Audit log
  console.log(JSON.stringify({
    event: 'email_sent',
    type: 'admin_notification',
    status: result!.success ? 'success' : 'failed',
    to: adminTo,
    ticketId: data.ticketId,
    from: data.email,
    ip: data.ip,
    messageId: result!.messageId,
    error: result!.error,
    duration,
    attempts: attempt,
    timestamp: new Date().toISOString(),
  }));

  return result!;
}

/**
 * Check if mail service is configured
 */
export function isMailConfigured(): boolean {
  return !!process.env.RESEND_API_KEY;
}
