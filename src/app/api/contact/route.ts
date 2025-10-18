import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/security/rate-limit';
import {
  sendUserAutoReply,
  sendAdminNotification,
  isMailConfigured,
} from '@/lib/mail/transport';
import { verifyRecaptcha } from '@/lib/utils/recaptcha';

/**
 * Contact form validation schema
 */
const contactFormSchema = z.object({
  name: z
    .string()
    .min(1, '名前を入力してください')
    .max(80, '名前は80文字以内で入力してください')
    .trim(),
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('有効なメールアドレスを入力してください')
    .trim(),
  message: z
    .string()
    .min(10, 'メッセージは10文字以上で入力してください')
    .max(2000, 'メッセージは2000文字以内で入力してください')
    .trim(),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

/**
 * Get client IP address from request
 */
function getClientIp(request: NextRequest): string {
  // Try various headers in order of preference
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  // Fallback to a generic identifier
  return 'unknown';
}

/**
 * Get User-Agent from request
 */
function getUserAgent(request: NextRequest): string {
  return request.headers.get('user-agent') || 'Unknown';
}

/**
 * Generate a unique ticket ID
 * Format: YYYYMMDD-HHMMSS-XXXXX (random 5 chars)
 */
function generateTicketId(): string {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
  const timePart = now.toTimeString().slice(0, 8).replace(/:/g, ''); // HHMMSS
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase(); // 5 random chars
  return `${datePart}-${timePart}-${randomPart}`;
}

/**
 * Format date/time for Japanese display
 * Format: YYYY年MM月DD日 HH:MM:SS
 */
function formatJapaneseDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
}

/**
 * POST /api/contact
 * Handle contact form submission
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();
  const receivedAt = new Date();

  try {
    // Check if mail service is configured
    if (!isMailConfigured()) {
      console.error('[Contact] Mail service not configured');
      return NextResponse.json(
        { error: 'メール送信サービスが設定されていません' },
        { status: 503 }
      );
    }

    // Get client IP and UA for rate limiting and metadata
    const clientIp = getClientIp(request);
    const userAgent = getUserAgent(request);

    // Check rate limit: 3 requests per 5 minutes
    const rateLimitResult = checkRateLimit(clientIp, {
      maxRequests: 3,
      windowMs: 5 * 60 * 1000, // 5 minutes
    });

    if (!rateLimitResult.allowed) {
      const resetAt = new Date(rateLimitResult.resetAt);
      console.warn('[Contact] Rate limit exceeded:', {
        ip: clientIp,
        resetAt: resetAt.toISOString(),
      });

      return NextResponse.json(
        {
          error: '送信回数が上限に達しました。しばらく時間をおいてから再度お試しください。',
          resetAt: resetAt.toISOString(),
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': '3',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetAt.toISOString(),
          },
        }
      );
    }

    // Parse request body
    let body: unknown;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: '不正なリクエストです' },
        { status: 400 }
      );
    }

    // Validate with zod
    const validationResult = contactFormSchema.safeParse(body);

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      console.warn('[Contact] Validation failed:', errors);

      return NextResponse.json(
        {
          error: 'バリデーションエラーが発生しました',
          details: errors,
        },
        { status: 400 }
      );
    }

    const formData: ContactFormData = validationResult.data;

    // Verify reCAPTCHA if configured
    const recaptchaToken = (body as any).recaptchaToken || null;
    const recaptchaResult = await verifyRecaptcha(recaptchaToken);

    if (!recaptchaResult.success) {
      console.warn('[Contact] reCAPTCHA verification failed');
      return NextResponse.json(
        { error: 'セキュリティ検証に失敗しました。ページを再読み込みして再度お試しください。' },
        { status: 400 }
      );
    }

    // Generate ticket ID and formatted timestamp
    const ticketId = generateTicketId();
    const receivedAtFormatted = formatJapaneseDateTime(receivedAt);

    // Prepare email data
    const userEmailData = {
      name: formData.name,
      email: formData.email,
      message: formData.message,
      ticketId,
      receivedAt: receivedAtFormatted,
    };

    const adminEmailData = {
      name: formData.name,
      email: formData.email,
      message: formData.message,
      ticketId,
      receivedAt: receivedAtFormatted,
      ip: clientIp,
      userAgent,
      captchaScore: recaptchaResult.score,
    };

    // Send emails concurrently
    const [userResult, adminResult] = await Promise.all([
      sendUserAutoReply(userEmailData),
      sendAdminNotification(adminEmailData),
    ]);

    const duration = Date.now() - startTime;

    // Check if both emails were sent successfully
    if (!userResult.success || !adminResult.success) {
      console.error('[Contact] Email sending failed:', {
        ticketId,
        userResult,
        adminResult,
        duration,
      });

      // Log partial failure
      if (userResult.success !== adminResult.success) {
        console.error('[Contact] Partial failure - one email succeeded:', {
          ticketId,
          userSuccess: userResult.success,
          adminSuccess: adminResult.success,
        });
      }

      return NextResponse.json(
        {
          error: 'メール送信に失敗しました。しばらく時間をおいてから再度お試しください。',
        },
        { status: 500 }
      );
    }

    // Success log
    console.log(JSON.stringify({
      event: 'contact_form_submitted',
      status: 'success',
      ticketId,
      ip: clientIp,
      userAgent,
      email: formData.email,
      name: formData.name,
      captchaScore: recaptchaResult.score,
      userMessageId: userResult.messageId,
      adminMessageId: adminResult.messageId,
      duration,
      timestamp: receivedAt.toISOString(),
    }));

    return NextResponse.json(
      {
        success: true,
        message: 'お問い合わせを受け付けました',
        ticketId, // Return ticket ID to client
      },
      {
        status: 200,
        headers: {
          'X-RateLimit-Limit': '3',
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': new Date(rateLimitResult.resetAt).toISOString(),
        },
      }
    );
  } catch (error) {
    const duration = Date.now() - startTime;

    console.error('[Contact] Unexpected error:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      duration,
      timestamp: receivedAt.toISOString(),
    });

    return NextResponse.json(
      { error: 'サーバーエラーが発生しました。しばらく時間をおいてから再度お試しください。' },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS /api/contact
 * Handle CORS preflight
 */
export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      status: 200,
      headers: {
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  );
}
