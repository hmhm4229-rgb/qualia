import { ReactNode } from 'react';

export function FilterCard({ children }: { children: ReactNode }) {
  return <section className="card p-4 sm:p-6 space-y-4">{children}</section>;
}
