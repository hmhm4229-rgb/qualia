'use client';
import { useEffect, useState } from 'react';

type Props = {
  enabled?: boolean;
};

export default function DrillHotkeys({ enabled = true }: Props) {
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const sel = (qa: string) => document.querySelector<HTMLElement>(`[data-qa="${qa}"]`);
    const click = (qa: string) => sel(qa)?.click();

    function pick(label: 'A' | 'B' | 'C' | 'D') {
      if (!click(`choice-${label}`)) {
        click(`label-${label}`);
      }
      sel(`choice-${label}`)?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        (document.activeElement as HTMLElement)?.isContentEditable;

      if (isTyping) return;

      if (['1','a'].includes(k)) { e.preventDefault(); pick('A'); return; }

      if (['2','b'].includes(k)) { e.preventDefault(); pick('B'); return; }

      if (['3','c'].includes(k)) { e.preventDefault(); pick('C'); return; }

      if (['4','d'].includes(k)) { e.preventDefault(); pick('D'); return; }

      if (k === 'enter') {
        e.preventDefault();
        if (!click('btn-answer')) {
          click('btn-next');
        }
        return;
      }

      if (k === 'e')                     { e.preventDefault(); click('btn-explain'); return; }

      if (k === 'n' || k === 'arrowright') { e.preventDefault(); click('btn-next'); return; }

      if (k === 'j' || k === 'arrowdown')   { e.preventDefault(); sel('next-choice')?.click?.(); return; }

      if (k === 'k' || k === 'arrowup')     { e.preventDefault(); sel('prev-choice')?.click?.(); return; }

      if (k === '?')                      { e.preventDefault(); setHelp(v => !v); return; }
     };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
   }, [enabled]);

  if (!help) return null;

  return (
    <div className="fixed inset-x-2 bottom-2 z-40 rounded-xl border bg-white/95 shadow p-3 text-sm">
      <b>ショートカット</b>：
      <span className="ml-2">1–4  / A–D：選択</span>
      <span className="ml-2">Enter：回答/次へ</span>
      <span className="ml-2">E：解説</span>
      <span className="ml-2">N  /  →：次へ</span>
      <span className="ml-2">J/K：選択移動</span>
      <span className="ml-2">?：このヘルプ</span>
    </div>
  );
}


