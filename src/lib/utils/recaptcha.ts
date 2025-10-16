/**
 * Google reCAPTCHA v3 verification utility
 * Skips verification if environment variables are not configured
 */

export type RecaptchaVerificationResult = {
  success: boolean;
  score?: number;
  error?: string;
};

/**
 * Verify reCAPTCHA v3 token
 * Returns success=true if verification passes OR if reCAPTCHA is not configured
 *
 * @param token - reCAPTCHA token from client
 * @param minScore - Minimum score required (0.0 - 1.0, default: 0.5)
 * @returns Verification result
 */
export async function verifyRecaptcha(
  token: string | null | undefined,
  minScore: number = 0.5
): Promise<RecaptchaVerificationResult> {
  const recaptchaSecret = process.env.RECAPTCHA_SECRET;

  // If reCAPTCHA is not configured, skip verification (pass through)
  if (!recaptchaSecret) {
    console.log('[reCAPTCHA] Not configured, skipping verification');
    return { success: true };
  }

  // If token is missing but reCAPTCHA is configured, fail
  if (!token) {
    console.warn('[reCAPTCHA] Token missing but reCAPTCHA is configured');
    return {
      success: false,
      error: 'reCAPTCHA token is required',
    };
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${encodeURIComponent(recaptchaSecret)}&response=${encodeURIComponent(token)}`,
    });

    if (!response.ok) {
      console.error('[reCAPTCHA] HTTP error:', response.status);
      return {
        success: false,
        error: `HTTP error: ${response.status}`,
      };
    }

    const data = await response.json();

    if (!data.success) {
      console.warn('[reCAPTCHA] Verification failed:', {
        errorCodes: data['error-codes'],
      });
      return {
        success: false,
        error: `Verification failed: ${data['error-codes']?.join(', ') || 'Unknown error'}`,
      };
    }

    // For reCAPTCHA v3, check score (0.0 - 1.0, higher is better)
    const score = data.score !== undefined ? parseFloat(data.score) : 1.0;

    if (score < minScore) {
      console.warn('[reCAPTCHA] Score too low:', {
        score,
        minScore,
        action: data.action,
      });
      return {
        success: false,
        score,
        error: `Score too low: ${score} < ${minScore}`,
      };
    }

    console.log('[reCAPTCHA] Verification successful:', {
      score,
      action: data.action,
      hostname: data.hostname,
    });

    return {
      success: true,
      score,
    };
  } catch (error) {
    console.error('[reCAPTCHA] Verification error:', error);

    // On error, fail open (allow request) to prevent blocking legitimate users
    // You can change this to `success: false` for stricter security
    return {
      success: true, // Fail open
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Check if reCAPTCHA is configured
 */
export function isRecaptchaConfigured(): boolean {
  return !!(process.env.RECAPTCHA_SECRET && process.env.NEXT_PUBLIC_RECAPTCHA_KEY);
}
