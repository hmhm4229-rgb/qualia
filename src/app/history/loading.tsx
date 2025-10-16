import Skeleton from '@/components/Skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-screen-md p-4 space-y-3">
      <Skeleton className="h-8 w-32" />
      <div className="card card-pad space-y-2">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
    </main>
  );
}
