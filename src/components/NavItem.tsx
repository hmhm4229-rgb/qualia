'use client';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";

export function NavItem({
  href,
  children,
  icon: Icon,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  icon?: LucideIcon;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const path = href.split('?')[0];
  const active = pathname === href || pathname === path || pathname.startsWith(path + '/');

  return (
    <Link
      href={href}
      onClick={onClick}
      className={clsx(
        "group flex items-center gap-3 rounded-xl px-3 py-2",
        // ベ�Eス�E�読みめE��ぁE��ントラスチE        "text-muted-foreground hover:text-foreground",
        // hover/active は白にしなぁE��ダーク面で視認性UP�E�E        "bg-transparent hover:bg-muted active:bg-muted",
        // キーボ�Eド操作�E可視化
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // 現在ペ�Eジ
        active && "bg-muted ring-1 ring-ring text-foreground"
      )}
    >
      {Icon && (
        <Icon className="size-4 text-muted-foreground group-hover:text-foreground" />
      )}
      <span className="truncate">{children}</span>
    </Link>
  );
}

