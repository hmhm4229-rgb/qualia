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
        // ベース：読みやすいコントラスト
        "text-slate-200 hover:text-slate-50",
        // hover/active は白にしない（ダーク面で視認性UP）
        "bg-transparent hover:bg-slate-800/70 active:bg-slate-700",
        // キーボード操作の可視化
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900",
        // 現在ページ
        active && "bg-slate-800 ring-1 ring-violet-400 text-slate-50"
      )}
    >
      {Icon && (
        <Icon className="size-4 text-slate-400 group-hover:text-slate-300" />
      )}
      <span className="truncate">{children}</span>
    </Link>
  );
}
