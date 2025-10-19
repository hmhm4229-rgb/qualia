'use client';

import { useParams } from 'next/navigation';
import SectionTimeBars from '@/components/SectionTimeBars';

export default function MockTimePage() {
  const params = useParams<{ id: string }>();
  const sessionId = params?.id ?? '';

  return (
    <main data-page="mock-time" className="mx-auto max-w-screen-md space-y-4 p-6">
      <h1 className="text-lg font-semibold">セクション別タイムマネジメント</h1>
      {sessionId ? (
        <SectionTimeBars sessionId={sessionId} />
      ) : (
        <div className="text-sm text-muted-foreground">セッションIDが見つかりません。</div>
      )}
    </main>
  );
}
