export async function fetchUnreadCount(): Promise<number> {
  const res = await fetch("/api/notifications/unread-count", { cache: "no-store" });
  if (!res.ok) return 0;
  const json = await res.json();
  return Number(json?.count ?? 0);
}

export async function markAllSeen(): Promise<void> {
  await fetch("/api/notifications/mark-seen", { method: "POST" });
}
