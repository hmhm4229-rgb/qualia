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
        // 繝吶・繧ｹ・夊ｪｭ縺ｿ繧・☆縺・さ繝ｳ繝医Λ繧ｹ繝・        "text-slate-200 hover:text-slate-50",
        // hover/active 縺ｯ逋ｽ縺ｫ縺励↑縺・ｼ医ム繝ｼ繧ｯ髱｢縺ｧ隕冶ｪ肴ｧUP・・        "bg-transparent hover:bg-slate-800/70 active:bg-slate-700",
        // 繧ｭ繝ｼ繝懊・繝画桃菴懊・蜿ｯ隕門喧
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // 迴ｾ蝨ｨ繝壹・繧ｸ
        active && "bg-slate-800 ring-1 ring-ring text-slate-50"
      )}
    >
      {Icon && (
        <Icon className="size-4 text-slate-400 group-hover:text-slate-300" />
      )}
      <span className="truncate">{children}</span>
    </Link>
  );
}

