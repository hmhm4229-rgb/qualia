/**
 * Email templates for contact form
 * Returns subject, text, and HTML versions of emails
 */

export type EmailTemplate = {
  subject: string;
  text: string;
  html: string;
};

export type UserAutoReplyData = {
  name: string;
  email: string;
  message: string;
  ticketId: string;
  receivedAt: string;
};

export type AdminNotificationData = {
  name: string;
  email: string;
  message: string;
  ticketId: string;
  receivedAt: string;
  ip: string;
  userAgent: string;
  captchaScore?: number;
};

/**
 * Generate auto-reply email for user
 */
export function generateUserAutoReply(data: UserAutoReplyData): EmailTemplate {
  const subject = `【Qualia】お問い合わせを受け付けました（受付番号：${data.ticketId}）`;

  const text = `
${data.name} 様

このたびは Qualia へお問い合わせいただきありがとうございます。
内容を確認のうえ、通常24時間以内（営業時間：平日10:00–18:00）にご返信いたします。

▼受付内容
・お名前：${data.name}
・メール：${data.email}
・受付番号：${data.ticketId}
・受付日時：${data.receivedAt}
・お問い合わせ内容：
${data.message}

※本メールは自動送信です。返信は不要です。
※お急ぎの場合は、件名に「至急」と付けて再度ご連絡ください。

—
株式会社井上技研（Qualia運営）
所在地：大阪府大阪市生野区田島６丁目14番30号
代表者：井上 裕幸
お問い合わせ：qualia.sikaku@gmail.com
`.trim();

  const html = `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', Meiryo, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <!-- Header -->
    <div style="background-color: #4f46e5; padding: 24px; text-align: center;">
      <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600;">Qualia</h1>
    </div>

    <!-- Content -->
    <div style="padding: 32px 24px;">
      <p style="margin: 0 0 16px 0; color: #374151; font-size: 16px; line-height: 1.6;">
        ${escapeHtml(data.name)} 様
      </p>

      <p style="margin: 0 0 24px 0; color: #374151; font-size: 16px; line-height: 1.6;">
        このたびは Qualia へお問い合わせいただきありがとうございます。<br>
        内容を確認のうえ、通常<strong>24時間以内</strong>（営業時間：平日10:00–18:00）にご返信いたします。
      </p>

      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">

      <!-- Receipt Details -->
      <div style="background-color: #f9fafb; border-left: 4px solid #4f46e5; padding: 16px; margin: 0 0 24px 0;">
        <p style="margin: 0 0 12px 0; color: #1f2937; font-size: 14px; font-weight: 600;">
          受付内容
        </p>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 4px 0; color: #6b7280; font-size: 13px; width: 100px;">お名前</td>
            <td style="padding: 4px 0; color: #374151; font-size: 13px;">${escapeHtml(data.name)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #6b7280; font-size: 13px;">メール</td>
            <td style="padding: 4px 0; color: #374151; font-size: 13px;">${escapeHtml(data.email)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #6b7280; font-size: 13px;">受付番号</td>
            <td style="padding: 4px 0; color: #4f46e5; font-size: 13px; font-family: monospace; font-weight: 600;">${escapeHtml(data.ticketId)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #6b7280; font-size: 13px;">受付日時</td>
            <td style="padding: 4px 0; color: #374151; font-size: 13px;">${escapeHtml(data.receivedAt)}</td>
          </tr>
        </table>
        <p style="margin: 12px 0 0 0; color: #6b7280; font-size: 13px;">
          お問い合わせ内容：
        </p>
        <p style="margin: 8px 0 0 0; color: #374151; font-size: 13px; line-height: 1.6; white-space: pre-wrap;">
${escapeHtml(data.message)}
        </p>
      </div>

      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">

      <p style="margin: 0 0 12px 0; color: #6b7280; font-size: 13px; line-height: 1.6;">
        ※本メールは自動送信です。返信は不要です。
      </p>

      <p style="margin: 0; color: #6b7280; font-size: 13px; line-height: 1.6;">
        ※お急ぎの場合は、件名に「至急」と付けて再度ご連絡ください。
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f9fafb; padding: 24px; border-top: 1px solid #e5e7eb;">
      <p style="margin: 0 0 8px 0; color: #1f2937; font-size: 13px; font-weight: 600;">
        株式会社井上技研（Qualia運営）
      </p>
      <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 12px;">
        所在地：大阪府大阪市生野区田島６丁目14番30号
      </p>
      <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 12px;">
        代表者：井上 裕幸
      </p>
      <p style="margin: 0; color: #6b7280; font-size: 12px;">
        お問い合わせ：<a href="mailto:qualia.sikaku@gmail.com" style="color: #4f46e5; text-decoration: none;">qualia.sikaku@gmail.com</a>
      </p>
    </div>
  </div>
</body>
</html>
`.trim();

  return { subject, text, html };
}

/**
 * Generate notification email for admin
 */
export function generateAdminNotification(data: AdminNotificationData): EmailTemplate {
  const subject = `［Qualia］新規お問い合わせ（${data.ticketId}）`;
  const captchaInfo = data.captchaScore !== undefined ? `${data.captchaScore.toFixed(2)}` : 'N/A';

  const text = `
新しいお問い合わせを受信しました。

▼メタ情報
・受付番号：${data.ticketId}
・受付日時：${data.receivedAt}
・送信元IP：${data.ip}
・UA：${data.userAgent}
・reCAPTCHA：${captchaInfo}

▼送信者
・お名前：${data.name}
・メール：${data.email}

▼本文
${data.message}

（対応メモ）
・担当：未定
・SLA：24時間以内に一次返信
・タグ：未設定

※この通知はシステムから自動送信されています。
`.trim();

  const html = `
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', Meiryo, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <!-- Header -->
    <div style="background-color: #1f2937; padding: 24px;">
      <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 600;">新規お問い合わせ</h1>
      <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 14px;">受付番号: ${escapeHtml(data.ticketId)}</p>
    </div>

    <!-- Content -->
    <div style="padding: 32px 24px;">
      <p style="margin: 0 0 24px 0; color: #374151; font-size: 16px; line-height: 1.6;">
        新しいお問い合わせを受信しました。
      </p>

      <!-- Meta Info -->
      <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 0 0 16px 0;">
        <h2 style="margin: 0 0 12px 0; color: #92400e; font-size: 14px; font-weight: 600;">
          メタ情報
        </h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 4px 0; color: #78350f; font-size: 13px; font-weight: 600; width: 120px;">受付番号</td>
            <td style="padding: 4px 0; color: #92400e; font-size: 13px; font-family: monospace;">${escapeHtml(data.ticketId)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #78350f; font-size: 13px; font-weight: 600;">受付日時</td>
            <td style="padding: 4px 0; color: #92400e; font-size: 13px;">${escapeHtml(data.receivedAt)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #78350f; font-size: 13px; font-weight: 600;">送信元IP</td>
            <td style="padding: 4px 0; color: #92400e; font-size: 13px; font-family: monospace;">${escapeHtml(data.ip)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #78350f; font-size: 13px; font-weight: 600;">UA</td>
            <td style="padding: 4px 0; color: #92400e; font-size: 12px; word-break: break-all;">${escapeHtml(data.userAgent)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #78350f; font-size: 13px; font-weight: 600;">reCAPTCHA</td>
            <td style="padding: 4px 0; color: #92400e; font-size: 13px;">${escapeHtml(captchaInfo)}</td>
          </tr>
        </table>
      </div>

      <!-- Sender Info -->
      <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; margin: 0 0 16px 0;">
        <h2 style="margin: 0 0 12px 0; color: #1e3a8a; font-size: 14px; font-weight: 600;">
          送信者情報
        </h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 4px 0; color: #1e40af; font-size: 13px; font-weight: 600; width: 120px;">お名前</td>
            <td style="padding: 4px 0; color: #1e3a8a; font-size: 13px;">${escapeHtml(data.name)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #1e40af; font-size: 13px; font-weight: 600;">メールアドレス</td>
            <td style="padding: 4px 0; color: #1e3a8a; font-size: 13px;">
              <a href="mailto:${escapeHtml(data.email)}" style="color: #2563eb; text-decoration: none;">${escapeHtml(data.email)}</a>
            </td>
          </tr>
        </table>
      </div>

      <!-- Message -->
      <div style="background-color: #f9fafb; border-left: 4px solid #6b7280; padding: 16px; margin: 0 0 16px 0;">
        <h2 style="margin: 0 0 12px 0; color: #1f2937; font-size: 14px; font-weight: 600;">
          お問い合わせ内容
        </h2>
        <p style="margin: 0; color: #374151; font-size: 13px; line-height: 1.6; white-space: pre-wrap;">
${escapeHtml(data.message)}
        </p>
      </div>

      <!-- Action Items -->
      <div style="background-color: #f0fdf4; border-left: 4px solid #22c55e; padding: 16px; margin: 0 0 24px 0;">
        <h2 style="margin: 0 0 12px 0; color: #166534; font-size: 14px; font-weight: 600;">
          対応メモ
        </h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 4px 0; color: #15803d; font-size: 13px; font-weight: 600; width: 80px;">担当</td>
            <td style="padding: 4px 0; color: #166534; font-size: 13px;">未定</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #15803d; font-size: 13px; font-weight: 600;">SLA</td>
            <td style="padding: 4px 0; color: #166534; font-size: 13px;">24時間以内に一次返信</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #15803d; font-size: 13px; font-weight: 600;">タグ</td>
            <td style="padding: 4px 0; color: #166534; font-size: 13px;">未設定</td>
          </tr>
        </table>
      </div>

      <p style="margin: 0; color: #6b7280; font-size: 12px; line-height: 1.6;">
        ※この通知はシステムから自動送信されています。
      </p>
    </div>

    <!-- Footer -->
    <div style="background-color: #f9fafb; padding: 16px; border-top: 1px solid #e5e7eb; text-align: center;">
      <p style="margin: 0; color: #9ca3af; font-size: 12px;">
        Qualia - 株式会社井上技研
      </p>
    </div>
  </div>
</body>
</html>
`.trim();

  return { subject, text, html };
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char] || char);
}
