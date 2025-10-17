// src/app/(auth)/layout.tsx
export const metadata = { title: "認証 | Qualia" };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {children}
    </div>
  );
}
