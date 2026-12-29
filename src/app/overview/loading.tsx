import { HeroSkeleton } from "@/components/hero-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div>
      <HeroSkeleton />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-11 w-full rounded-xl sm:max-w-sm" />
        <Skeleton className="h-10 w-72 rounded-xl" />
      </div>
      <div className="space-y-2 rounded-2xl border bg-card p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    </div>
  );
}
