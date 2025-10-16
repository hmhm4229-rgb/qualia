import Skeleton from '@/components/Skeleton';

export default function Loading() {
  return (
    <main className="mx-auto max-w-screen-md p-4 space-y-4">
      <Skeleton className="h-10 w-40" />
      <div className="card card-pad space-y-2">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
      <div className="card card-pad space-y-2">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-full" />
      </div>
    </main>
  );
}
