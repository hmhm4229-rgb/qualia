import { NextResponse } from "next/server";
import { getAuthedUser } from "@/lib/authn";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const u = await getAuthedUser(req).catch(() => null);
  if (!u) return NextResponse.json({ count: 0 }, { status: 200 });

  // Get user's last seen timestamp
  const user = await prisma.user.findUnique({
    where: { id: u.id },
    select: { notificationLastSeenAt: true },
  });

  // Get all notifications for this user
  const notifications = await prisma.notification.findMany({
    where: { userId: u.id },
    select: { createdAt: true },
    orderBy: { createdAt: 'desc' },
  });

  const lastSeen = user?.notificationLastSeenAt ?? new Date(0);

  // Count notifications created after last seen timestamp
  const count = notifications.filter((n) => new Date(n.createdAt) > lastSeen).length;

  return NextResponse.json({ count });
}
