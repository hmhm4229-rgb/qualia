// src/app/(auth)/layout.tsx
export const metadata = { title: "認証 | Qualia" };
export const dynamic = 'force-dynamic';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {children}
    </div>
  );
}
