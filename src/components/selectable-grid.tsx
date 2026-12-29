"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, SearchX, Tag } from "lucide-react";
import { DeleteBar } from "@/components/delete-bar";
import { SearchField } from "@/components/search-field";
import { categoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";

export type GridItem = {
  id: string;
  name: string;
  href: string;
  meta: string;
  units: number;
  outOfStock: number;
  productCount: number;
};

export function SelectableGrid({
  items,
  isAdmin,
  iconType,
  noun,
  searchPlaceholder,
  deleteEndpoint,
  deleteWarning,
}: {
  items: GridItem[];
  isAdmin: boolean;
  iconType: "category" | "brand";
  noun: string;
  searchPlaceholder: string;
  deleteEndpoint: string;
  deleteWarning: string;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const plural = noun.endsWith("y") ? `${noun.slice(0, -1)}ies` : `${noun}s`;

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase();
    return text ? items.filter((item) => item.name.toLowerCase().includes(text)) : items;
  }, [items, query]);

  // Ignore ids that no longer exist after a refresh.
  const validSelected = selected.filter((id) => items.some((item) => item.id === id));

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SearchField value={query} onChange={setQuery} placeholder={searchPlaceholder} />
        <p className="text-sm text-muted-foreground">
          {query
            ? `${visible.length} of ${items.length} ${plural}`
            : `${items.length} ${items.length === 1 ? noun : plural}`}
        </p>
      </div>

      {isAdmin && (
        <DeleteBar
          ids={validSelected}
          names={items.filter((i) => validSelected.includes(i.id)).map((i) => i.name)}
          total={items.length}
          noun={noun}
          endpoint={deleteEndpoint}
          warning={deleteWarning}
          onSelectAll={() => setSelected(items.map((i) => i.id))}
          onClear={() => setSelected([])}
        />
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <SearchX className="mb-3 size-8 text-muted-foreground" />
          <p className="font-semibold">No {plural} match “{query}”</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different name.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item, index) => {
            const checked = validSelected.includes(item.id);
            const Icon = iconType === "category" ? categoryIcon(item.name) : Tag;
            return (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(index, 14) * 35}ms` }}
                className={cn(
                  "group relative flex items-stretch rounded-2xl border bg-card shadow-sm transition-all duration-300 fill-mode-backwards hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500",
                  checked && "border-primary ring-2 ring-primary/30",
                )}
              >
                {isAdmin && (
                  <label className="flex cursor-pointer items-center pl-4">
                    <input
                      type="checkbox"
                      className="size-4 cursor-pointer accent-primary"
                      checked={checked}
                      onChange={() => toggle(item.id)}
                      aria-label={`Select ${item.name}`}
                    />
                  </label>
                )}
                <Link
                  href={item.href}
                  className="flex min-w-0 flex-1 flex-col gap-4 rounded-2xl p-5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[oklch(0.16_0_0)] text-white shadow-inner ring-1 ring-black/10 transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:shadow-lg group-hover:shadow-primary/30">
                      <Icon className="size-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-semibold">{item.name}</span>
                      <span className="text-xs text-muted-foreground">{item.meta}</span>
                    </span>
                    <ChevronRight className="size-5 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs font-medium">
                    {item.productCount === 0 ? (
                      <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                        No products yet
                      </span>
                    ) : (
                      <>
                        <span className="rounded-full bg-success/10 px-2.5 py-1 text-success">
                          {item.units.toLocaleString("en-IN")} in stock
                        </span>
                        {item.outOfStock > 0 && (
                          <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-destructive">
                            {item.outOfStock} out of stock
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
