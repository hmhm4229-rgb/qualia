// src/components/shell/TopNav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { isAdminEmail } from "@/lib/authz";

function Pill({ href, children, active }: { href: string; children: React.ReactNode; active?: boolean }) {
  return (
    <Link
      href={href}
      className={[
        "rounded-full px-3 py-1.5 text-sm font-medium transition",
        active ? "bg-card/10 text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-card/5",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export default function TopNav() {
  const { data } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState<"learn" | "progress" | "admin" | "user" | null>(null);
  const admin = isAdminEmail(data?.user?.email);

  const Drop = ({
    label,
    id,
    items,
  }: { label: string; id: "learn" | "progress" | "admin" | "user"; items: React.ReactNode }) => (
    <div className="relative">
      <button
        onClick={() => setOpen(open === id ? null : id)}
        className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-card/5 hover:text-foreground"
        aria-expanded={open === id}
      >
        {label}
      </button>
      {open === id && (
        <div className="absolute left-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#0f1420] p-1 shadow-lg">
          {items}
        </div>
      )}
    </div>
  );

  const Item = ({ href, label }: { href: string; label: string }) => (
    <Link href={href} className="block rounded-lg px-3 py-2 text-sm text-foreground hover:bg-card/10" onClick={() => setOpen(null)}>
      {label}
    </Link>
  );

  return (
    <div className="sticky top-0 z-40 border-b border-white/5 bg-[#0b0f17]">{/* ← blur無し・不透明 */}
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4">
        <Link href="/dashboard" className="text-lg font-extrabold tracking-tight">Qualia</Link>

        <nav className="hidden items-center gap-2 md:flex">
          <Pill href="/dashboard" active={pathname?.startsWith("/dashboard")}>ホーム</Pill>
          <Drop id="learn" label="学習" items={<><Item href="/drill" label="ドリル" /><Item href="/mock" label="模試" /><Item href="/flashcards" label="暗記カード" /></>} />
          <Drop id="progress" label="進捗" items={<><Item href="/history" label="履歴" /><Item href="/coverage" label="カバレッジ" /></>} />
          <Pill href="/pricing" active={pathname === "/pricing"}>料金</Pill>
          <Pill href="/support" active={pathname === "/support"}>ヘルプ</Pill>
          {admin && (
            <Drop id="admin" label="管理" items={<>
              <Item href="/admin/ai/explanations" label="AI解説" />
              <Item href="/admin/ai/explanations/batch" label="AI一括（ドラフト）" />
              <div className="mx-2 my-1 h-px bg-card/10" />
              <Item href="/users" label="ユーザー管理" />
              <Item href="/settings" label="設定" />
            </>} />
          )}
        </nav>

        <div className="flex items-center gap-2">
          {!data?.user ? (
            <Pill href="/signin" active={pathname === "/signin"}>ログイン</Pill>
          ) : (
            <div className="relative">
              <button
                onClick={() => setOpen(open === "user" ? null : "user")}
                className="rounded-full border border-white/10 bg-card/5 px-3 py-1.5 text-sm text-foreground hover:bg-card/10"
                aria-expanded={open === "user"}
              >
                アカウント
              </button>
              {open === "user" && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#0f1420] p-1 text-sm shadow-lg">
                  <div className="px-3 py-2 text-muted-foreground">{data.user.email ?? "未設定"}</div>
                  <Item href="/settings" label="設定" />
                  <Item href="/support" label="ヘルプ" />
                  <div className="mx-2 my-1 h-px bg-card/10" />
                  <Item href="/dashboard?lang=en" label="EN / 日本語" />
                  <button onClick={() => signOut()} className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-red-300 hover:bg-red-500/10">
                    ログアウト
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
