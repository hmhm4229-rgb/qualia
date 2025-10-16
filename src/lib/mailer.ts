type SendArgs = { to: string; subject: string; html: string };

export async function sendEmail(args: SendArgs) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: true, mode: 'simulated' as const };
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Qualia <no-reply@qualia.local>',
        to: [args.to],
        subject: args.subject,
        html: args.html,
      }),
    });
    const ok = r.ok;
    return { ok, mode: 'resend' as const };
  } catch {
    return { ok: false, mode: 'resend' as const };
  }
}
