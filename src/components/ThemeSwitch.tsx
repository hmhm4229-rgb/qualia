'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function ThemeSwitch(){
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">テーマ</span>
        <select className="rounded border px-2 py-1 bg-muted" disabled>
          <option>読込中...</option>
        </select>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">テーマ</span>
      <select
        value={theme}
        onChange={e => setTheme(e.target.value)}
        className="rounded border px-2 py-1 bg-card hover:bg-muted transition-colors"
        data-qa="theme-select"
      >
        <option value="light">ライト</option>
        <option value="dark">ダーク</option>
        <option value="system">システム</option>
      </select>
    </div>
  );
}
