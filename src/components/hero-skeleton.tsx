import { Skeleton } from "@/components/ui/skeleton";

export function HeroSkeleton({ stats = 4 }: { stats?: number }) {
  return (
    <div className="mb-8 space-y-6 rounded-3xl bg-[oklch(0.13_0_0)] p-5 sm:p-8">
      <Skeleton className="h-4 w-44 bg-white/10" />
      <div className="space-y-3">
        <Skeleton className="h-3 w-28 bg-white/10" />
        <Skeleton className="h-9 w-72 max-w-full bg-white/15" />
        <Skeleton className="h-4 w-96 max-w-full bg-white/10" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: stats }).map((_, index) => (
          <Skeleton key={index} className="h-[62px] rounded-xl bg-white/10" />
        ))}
      </div>
    </div>
  );
}
