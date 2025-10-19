'use client';
import { useEffect, useState } from 'react';

type ToastKind = 'info' | 'ok' | 'warn' | 'err';

type ToastData = {
  id: string;
  kind: ToastKind;
  msg: string;
};

export function fireToast(kind: ToastKind, msg: string) {
  const id = Math.random().toString(36).slice(2);
  window.dispatchEvent(new CustomEvent('qualia:toast', { detail: { id, kind, msg } }));
}

export function ToastHost() {
  const [list, setList] = useState<ToastData[]>([]);

  useEffect(() => {
    function onToast(e: Event) {
      const { id, kind, msg } = (e as CustomEvent).detail;
      setList((prev) => [...prev, { id, kind, msg }]);
      setTimeout(() => {
        setList((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    }
    window.addEventListener('qualia:toast', onToast);
    return () => window.removeEventListener('qualia:toast', onToast);
  }, []);

  if (list.length === 0) return null;

  return (
    <div
      className="fixed top-0 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}
      aria-live="polite"
      data-qa="toast-host"
    >
      <div className="space-y-2">
        {list.map((t) => (
          <div
            key={t.id}
            className={`rounded px-4 py-2 text-sm shadow-lg pointer-events-auto ${getBgClass(t.kind)}`}
            role="status"
          >
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}

function getBgClass(kind: ToastKind): string {
  if (kind === 'ok') return 'bg-emerald-600 text-foreground';
  if (kind === 'warn') return 'bg-amber-500 text-foreground';
  if (kind === 'err') return 'bg-red-600 text-foreground';
  return 'bg-muted text-foreground';
}
