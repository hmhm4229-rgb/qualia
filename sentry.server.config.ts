import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.2,
  beforeSend(event) {
    // Remove PII (personal identifiable information)
    if (event.user) {
      delete event.user.email;
      delete event.user.username;
    }
    return event;
  }
});
