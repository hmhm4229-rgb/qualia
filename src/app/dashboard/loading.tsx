import Skeleton from '@/components/Skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-screen-md p-4 space-y-3">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-32 w-full" />
    </main>
  );
}
