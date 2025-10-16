"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`px-3 py-2 rounded-xl text-sm ${active ? "bg-gray-100 font-semibold" : "hover:bg-gray-50"}`}
      aria-current={active ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-gray-200">
        <div className="container-responsive flex items-center justify-between h-14">
          <Link href="/" className="font-bold text-base">Qualia</Link>
          <nav className="flex gap-1">
            <NavLink href="/" label="Home" />
            <NavLink href="/dashboard" label="Dashboard" />
            <NavLink href="/drill" label="Drill" />
            <NavLink href="/mock" label="Mock" />
            <NavLink href="/attempts" label="History" />
          </nav>
        </div>
      </header>
      <main className="container-responsive py-6 flex-1">{children}</main>
      <footer className="border-t border-gray-200">
        <div className="container-responsive text-xs text-gray-500 py-4">© {new Date().getFullYear()} Qualia</div>
      </footer>
    </div>
  );
}
