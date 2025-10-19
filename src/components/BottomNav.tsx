'use client';
import { usePathname } from 'next/navigation';
import { Home, PencilLine, FlaskConical, BarChart3, Settings as Cog, LucideIcon } from 'lucide-react';
import PrefetchLink from './PrefetchLink';

type Item = { href:string; label:string; key:string; icon: LucideIcon };
const ITEMS: Item[] = [
  { href: '/dashboard', label: 'ホ�Eム', key:'dashboard', icon: Home },
  { href: '/drill',     label: 'ドリル', key:'drill',     icon: PencilLine },
  { href: '/mock',      label: '模試',   key:'mock',      icon: FlaskConical },
  { href: '/history',   label: '履歴',   key:'history',   icon: BarChart3 },
  { href: '/settings',  label: '設宁E,   key:'settings',  icon: Cog },
];

// ドリルペ�EジのチE�Eタを事前読み込み
function prewarmDrill() {
  if (typeof window === 'undefined') return;
  fetch('/api/drill/next').catch(() => {});
}

export default function BottomNav(){
  const pathname = usePathname() || '/';
  const hide =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/api');
  if (hide) return null;

  return (
    <nav role="navigation" aria-label="ボトムナビ"
      className="fixed bottom-0 inset-x-0 border-t border-slate-700 bg-slate-900/95 backdrop-blur supports-[backdrop-filter]:bg-slate-900/90"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        zIndex: 50
      }}>
      <ul className="mx-auto max-w-screen-sm grid grid-cols-5">
        {ITEMS.map(it => {
          const active = pathname === it.href || pathname.startsWith(it.href + '/');
          const Icon = it.icon;
          return (
            <li key={it.key}>
              <PrefetchLink
                href={it.href}
                prewarm={it.key === 'drill' ? prewarmDrill : undefined}
                className={`flex flex-col items-center justify-center py-2 touch-target text-[11px] ${active ? 'text-primary font-semibold' : 'text-slate-400'}`}
              >
                <div aria-current={active ? 'page' : undefined} data-qa={`bottom-${it.key}`}>
                  <Icon size={18} strokeWidth={2.25} aria-hidden="true" />
                  <span className="mt-0.5">{it.label}</span>
                </div>
              </PrefetchLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

