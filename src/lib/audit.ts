import { prisma } from '@/lib/prisma';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function logEvent(userId: string, name: string, props: any = {}) {
  try {
    const propertiesJson = typeof props === 'string' ? props : JSON.stringify(props);
    await prisma.eventLog.create({ data: { userId, name, propertiesJson } });
  } catch {
    // Silently fail if eventLog table doesn't exist
  }
}
