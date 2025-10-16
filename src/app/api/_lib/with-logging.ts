import { logger } from "@/lib/logger";

export const withLogging =
  <T extends (...args: any[]) => Promise<Response>>(handler: T) =>
  async (...args: Parameters<T>): Promise<Response> => {
    const start = Date.now();
    const request = args[0] as Request;

    try {
      const res = await handler(...args);
      const duration = Date.now() - start;

      logger.info({
        method: request.method,
        path: new URL(request.url).pathname,
        status: res.status,
        duration,
      });

      return res;
    } catch (error: any) {
      const duration = Date.now() - start;

      logger.error({
        method: request.method,
        path: new URL(request.url).pathname,
        error: error?.message,
        stack: error?.stack,
        duration,
      });

      throw error;
    }
  };
