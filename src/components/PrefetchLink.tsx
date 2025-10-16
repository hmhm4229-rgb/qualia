'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';

export default function PrefetchLink({
  href,
  children,
  className,
  prewarm
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  prewarm?: () => void;
}) {
  const router = useRouter();
  const warmed = useRef(false);

  const warm = () => {
    if (warmed.current) return;
    warmed.current = true;
    router.prefetch(href);
    prewarm?.();
  };

  return (
    <Link
      href={href}
      onMouseEnter={warm}
      onTouchStart={warm}
      className={className}
    >
      {children}
    </Link>
  );
}
