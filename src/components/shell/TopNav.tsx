// src/components/shell/TopNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { isAdminEmail } from "@/lib/authz";

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={[
        "rounded-full px-3 py-1.5 text-sm font-medium transition",
        active
          ? "bg-white/10 text-white"
          : "text-zinc-300 hover:text-white hover:bg-white/5",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export default function TopNav() {
  const { data } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState<"learn" | "progress" | "admin" | null>(null);

  const admin = isAdminEmail(data?.user?.email);

  const Item = ({
    href,
    label,
  }: {
    href: string;
    label: string;
  }) => (
    <Link
      href={href}
      className="block rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
      onClick={() => setOpen(null)}
    >
      {label}
    </Link>
  );

  return (
    <div className="sticky top-0 z-40 border-b border-white/5 bg-[#0b0f17]/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4">
        {/* Brand */}
        <Link href="/" className="text-lg font-extrabold tracking-tight">
          Qualia
        </Link>

        {/* Center: compact nav */}
        <nav className="hidden items-center gap-2 md:flex">
          {/* 学習 */}
          <div className="relative">
            <button
              onClick={() => setOpen(open === "learn" ? null : "learn")}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white aria-expanded:bg-white/10"
              aria-expanded={open === "learn"}
            >
              学習
            </button>
            {open === "learn" && (
              <div
                className="absolute left-0 mt-2 w-44 rounded-xl border border-white/10 bg-[#0f1420] p-1 shadow-lg"
                role="menu"
              >
                <Item href="/drill" label="ドリル" />
                <Item href="/mock" label="模試" />
                <Item href="/flashcards" label="暗記カード" />
              </div>
            )}
          </div>

          {/* 進捗 */}
          <div className="relative">
            <button
              onClick={() => setOpen(open === "progress" ? null : "progress")}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white"
              aria-expanded={open === "progress"}
            >
              進捗
            </button>
            {open === "progress" && (
              <div
                className="absolute left-0 mt-2 w-44 rounded-xl border border-white/10 bg-[#0f1420] p-1 shadow-lg"
                role="menu"
              >
                <Item href="/history" label="履歴" />
                <Item href="/coverage" label="カバレッジ" />
              </div>
            )}
          </div>

          <NavLink href="/support" active={pathname === "/support"}>
            ヘルプ
          </NavLink>
          <NavLink href="/pricing" active={pathname === "/pricing"}>
            料金
          </NavLink>

          {/* Admin only */}
          {admin && (
            <div className="relative">
              <button
                onClick={() => setOpen(open === "admin" ? null : "admin")}
                className="rounded-full px-3 py-1.5 text-sm font-semibold text-indigo-200 hover:bg-indigo-500/10 hover:text-white"
                aria-expanded={open === "admin"}
              >
                管理
              </button>
              {open === "admin" && (
                <div
                  className="absolute left-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#0f1420] p-1 shadow-lg"
                  role="menu"
                >
                  <Item href="/admin/ai/explanations" label="AI解説" />
                  <Item
                    href="/admin/ai/explanations/batch"
                    label="AI一括（ドラフト）"
                  />
                  <div className="mx-2 my-1 h-px bg-white/10" />
                  <Item href="/users" label="ユーザー管理" />
                  <Item href="/settings" label="設定" />
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Right: user */}
        <div className="flex items-center gap-2">
          {!data?.user ? (
            <NavLink href="/signin" active={pathname === "/signin"}>
              ログイン
            </NavLink>
          ) : (
            <UserMenu email={data.user.email ?? ""} onSignOut={() => signOut()} />
          )}
        </div>
      </div>
    </div>
  );
}

function UserMenu({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-zinc-200 hover:bg-white/10"
        aria-expanded={open}
      >
        アカウント
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#0f1420] p-1 text-sm shadow-lg">
          <div className="px-3 py-2 text-zinc-400">{email || "未設定"}</div>
          <Link
            href="/settings"
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/10"
            onClick={() => setOpen(false)}
          >
            設定
          </Link>
          <Link
            href="/support"
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/10"
            onClick={() => setOpen(false)}
          >
            ヘルプ
          </Link>
          <div className="mx-2 my-1 h-px bg-white/10" />
          {/* Language toggle（簡易） */}
          <Link
            href="/?lang=en"
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-white/10"
            onClick={() => setOpen(false)}
          >
            EN / 日本語
          </Link>
          <button
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-red-300 hover:bg-red-500/10"
          >
            ログアウト
          </button>
        </div>
      )}
    </div>
  );
}
