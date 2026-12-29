import Image from "next/image";
import { Breadcrumbs, type Crumb } from "@/components/page-header";
import { HeroStats, type Stat } from "@/components/hero-stats";

// Dark, brand-matching header banner with live stats.
export function Hero({
  crumbs,
  eyebrow,
  title,
  subtitle,
  action,
  stats,
}: {
  crumbs?: Crumb[];
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  stats?: Stat[];
}) {
  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl bg-[oklch(0.13_0_0)] p-5 text-white shadow-lg ring-1 ring-black/10 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-500 sm:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-red-600/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 left-1/4 size-72 rounded-full bg-blue-600/20 blur-3xl"
      />
      <Image
        src="/logo.png"
        alt=""
        aria-hidden
        width={260}
        height={260}
        className="pointer-events-none absolute -right-10 -bottom-10 hidden rotate-12 opacity-15 select-none sm:block"
      />

      <div className="relative space-y-6">
        {crumbs && crumbs.length > 0 && <Breadcrumbs crumbs={crumbs} tone="dark" />}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            {eyebrow && (
              <p className="text-xs font-semibold tracking-[0.2em] text-red-400 uppercase">{eyebrow}</p>
            )}
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            {subtitle && <p className="text-sm text-white/65 sm:text-base">{subtitle}</p>}
          </div>
          {action}
        </div>
        {stats && stats.length > 0 && <HeroStats stats={stats} />}
      </div>
    </section>
  );
}
