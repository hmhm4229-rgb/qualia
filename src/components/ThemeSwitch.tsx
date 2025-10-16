'use client';
import { useEffect, useState } from 'react';

export default function ThemeSwitch(){
  const [mode, setMode] = useState<'light'|'dark'|'system'>('system');

  useEffect(() => {
    const saved = (localStorage.getItem('theme') as 'light'|'dark'|'system') || 'system';
    setMode(saved);
  }, []);

  function apply(next: 'light'|'dark'|'system') {
    setMode(next);
    localStorage.setItem('theme', next);
    const el = document.documentElement;
    const prefers = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = (next === 'dark') || (next === 'system' && prefers);
    el.classList.toggle('dark', dark);
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted">テーマ</span>
      <select
        value={mode}
        onChange={e => apply(e.target.value as 'light'|'dark'|'system')}
        className="rounded border-subtle border px-2 py-1 bg-surface2"
        data-qa="theme-select"
      >
        <option value="light">ライト</option>
        <option value="dark">ダーク</option>
        <option value="system">システム</option>
      </select>
    </div>
  );
}
