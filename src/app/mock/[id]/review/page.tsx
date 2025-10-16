'use client';
import { useParams } from 'next/navigation';
import ReviewPlayer from '@/components/ReviewPlayer';

export default function MockReviewPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || '';
  return (
    <main data-page="mock-review" className="mx-auto max-w-screen-md p-6 space-y-4">
      <h1 className="text-lg font-semibold">見直しモード（間違えた問題）</h1>
      <ReviewPlayer sessionId={id} />
    </main>
  );
}
