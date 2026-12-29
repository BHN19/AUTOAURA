import { cn } from "@/lib/utils";

export type Stat = {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  tone?: "default" | "success" | "danger";
};

const toneClasses = {
  default: "bg-white/10 text-white",
  success: "bg-emerald-500/15 text-emerald-300",
  danger: "bg-red-500/15 text-red-300",
};

// Stat tiles shown inside dark hero banners.
export function HeroStats({ stats }: { stats: Stat[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm sm:gap-3"
        >
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10 [&_svg]:size-4 sm:[&_svg]:size-5",
              toneClasses[stat.tone ?? "default"],
            )}
          >
            {stat.icon}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xl leading-tight font-bold text-white tabular-nums">
              {typeof stat.value === "number" ? stat.value.toLocaleString("en-IN") : stat.value}
            </p>
            <p className="text-xs leading-tight text-white/60">{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
