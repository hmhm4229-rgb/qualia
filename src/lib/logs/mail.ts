/**
 * Mail logging utility
 * Logs email send results to JSON format for audit trail
 * Can be easily replaced with database logging in the future
 */

export type MailLogLevel = 'info' | 'warn' | 'error';

export type MailLogData = {
  event: string;
  type: 'user_auto_reply' | 'admin_notification' | 'general';
  status: 'success' | 'failed' | 'pending';
  to?: string;
  from?: string;
  subject?: string;
  messageId?: string;
  error?: string;
  duration?: number;
  attempts?: number;
  ip?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
};

/**
 * Log mail event to JSON format
 */
export function logMailEvent(level: MailLogLevel, data: Partial<MailLogData>): void {
  const logData: MailLogData = {
    event: data.event || 'mail_event',
    type: data.type || 'general',
    status: data.status || 'pending',
    to: data.to,
    from: data.from,
    subject: data.subject,
    messageId: data.messageId,
    error: data.error,
    duration: data.duration,
    attempts: data.attempts,
    ip: data.ip,
    metadata: data.metadata,
    timestamp: data.timestamp || new Date().toISOString(),
  };

  const logString = JSON.stringify(logData);

  switch (level) {
    case 'info':
      console.log(logString);
      break;
    case 'warn':
      console.warn(logString);
      break;
    case 'error':
      console.error(logString);
      break;
  }
}

/**
 * Log successful email send
 */
export function logMailSuccess(data: {
  type: 'user_auto_reply' | 'admin_notification';
  to: string;
  from: string;
  subject: string;
  messageId?: string;
  duration?: number;
  attempts?: number;
  ip?: string;
}): void {
  logMailEvent('info', {
    event: 'email_sent',
    type: data.type,
    status: 'success',
    to: data.to,
    from: data.from,
    subject: data.subject,
    messageId: data.messageId,
    duration: data.duration,
    attempts: data.attempts,
    ip: data.ip,
  });
}

/**
 * Log failed email send
 */
export function logMailFailure(data: {
  type: 'user_auto_reply' | 'admin_notification';
  to: string;
  from: string;
  subject: string;
  error: string;
  duration?: number;
  attempts?: number;
  ip?: string;
  metadata?: Record<string, unknown>;
}): void {
  logMailEvent('error', {
    event: 'email_failed',
    type: data.type,
    status: 'failed',
    to: data.to,
    from: data.from,
    subject: data.subject,
    error: data.error,
    duration: data.duration,
    attempts: data.attempts,
    ip: data.ip,
    metadata: data.metadata,
  });
}

/**
 * Log general mail-related event
 */
export function logMailInfo(message: string, metadata?: Record<string, unknown>): void {
  logMailEvent('info', {
    event: 'mail_info',
    type: 'general',
    status: 'success',
    metadata: { message, ...metadata },
  });
}

/**
 * Log mail-related warning
 */
export function logMailWarning(message: string, metadata?: Record<string, unknown>): void {
  logMailEvent('warn', {
    event: 'mail_warning',
    type: 'general',
    status: 'failed',
    error: message,
    metadata,
  });
}

/**
 * Log mail-related error
 */
export function logMailError(message: string, error?: Error | unknown, metadata?: Record<string, unknown>): void {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  logMailEvent('error', {
    event: 'mail_error',
    type: 'general',
    status: 'failed',
    error: `${message}: ${errorMessage}`,
    metadata: {
      ...metadata,
      stack: errorStack,
    },
  });
}
