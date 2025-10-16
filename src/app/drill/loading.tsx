import Skeleton from '@/components/Skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-screen-md p-4 space-y-3">
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </main>
  );
}
