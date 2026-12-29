"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { ClipboardCopy, PackageCheck, PackageX, RefreshCw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/states";
import { SearchField } from "@/components/search-field";
import { cn } from "@/lib/utils";

export type OverviewItem = {
  categoryId: string;
  category: string;
  brandId: string;
  brand: string;
  inStock: number;
  outOfStock: number;
  units: number;
  outNames: string[];
};

const REFRESH_MS = 20_000;

const timeFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

const headClass = "px-4 py-3 text-xs font-semibold tracking-wide uppercase";

export function OverviewTable({
  rows,
  generatedAt,
}: {
  rows: OverviewItem[];
  generatedAt: string;
}) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [query, setQuery] = useState("");
  const [onlyOut, setOnlyOut] = useState(false);

  // Keep the numbers current: refresh on an interval and whenever the tab becomes active again.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") startRefresh(() => router.refresh());
    };
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [router]);

  const text = query.trim().toLowerCase();
  const visible = rows.filter((row) => {
    if (onlyOut && row.outOfStock === 0) return false;
    return (
      !text ||
      row.category.toLowerCase().includes(text) ||
      row.brand.toLowerCase().includes(text) ||
      row.outNames.some((name) => name.toLowerCase().includes(text))
    );
  });
  const needReorder = rows.filter((row) => row.outOfStock > 0).length;

  async function copyReorderList() {
    const lines = rows
      .filter((row) => row.outOfStock > 0)
      .map((row) => `• ${row.category} / ${row.brand}: ${row.outNames.join(", ")}`);
    if (lines.length === 0) {
      toast.info("Nothing to reorder, everything is in stock.");
      return;
    }
    const message = `AUTO AURA – Reorder list (${timeFormat.format(new Date(generatedAt))})\n\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(message);
      toast.success(`Copied ${lines.length} ${lines.length === 1 ? "line" : "lines"} to your clipboard`);
    } catch {
      toast.error("Could not copy. Please allow clipboard access.");
    }
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="Nothing to show yet"
        description="Add categories, brands and products to see the overview here."
      />
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SearchField value={query} onChange={setQuery} placeholder="Search category, brand or product…" />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyOut((value) => !value)}
            aria-pressed={onlyOut}
            className={cn(
              "flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium shadow-sm transition-all",
              onlyOut
                ? "border-destructive bg-destructive text-white"
                : "bg-card text-foreground hover:border-destructive/50",
            )}
          >
            <PackageX className="size-4" />
            Needs reorder
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                onlyOut ? "bg-white/25" : "bg-destructive/10 text-destructive",
              )}
            >
              {needReorder}
            </span>
          </button>
          <Button variant="outline" size="lg" className="h-10 bg-card" onClick={copyReorderList}>
            <ClipboardCopy /> Copy reorder list
          </Button>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          Live · updated {timeFormat.format(new Date(generatedAt))}
        </span>
        <button
          type="button"
          onClick={() => startRefresh(() => router.refresh())}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium transition-colors hover:bg-card hover:text-foreground disabled:opacity-60"
        >
          <RefreshCw className={cn("size-3.5", isRefreshing && "animate-spin")} /> Refresh
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <SearchX className="mb-3 size-8 text-muted-foreground" />
          <p className="font-semibold">{onlyOut && !text ? "Nothing to reorder" : "No results"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {onlyOut && !text ? "Every product is in stock." : "Try a different search."}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visible.map((row, index) => (
              <div
                key={row.brandId}
                className={cn(
                  "rounded-2xl border bg-card p-4 shadow-sm",
                  row.outOfStock > 0 && "border-l-4 border-l-destructive",
                )}
              >
                <p className="text-xs text-muted-foreground">#{index + 1}</p>
                <Link
                  href={`/categories/${row.categoryId}`}
                  className="text-sm font-medium text-muted-foreground hover:text-primary"
                >
                  {row.category}
                </Link>
                <Link
                  href={`/categories/${row.categoryId}/brands/${row.brandId}`}
                  className="block text-lg font-semibold hover:text-primary"
                >
                  {row.brand}
                </Link>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-success/10 p-3">
                    <p className="text-xs font-medium text-success">In stock</p>
                    <p className="text-2xl font-bold text-success tabular-nums">{row.inStock}</p>
                    <p className="text-xs text-muted-foreground">{row.units.toLocaleString("en-IN")} units</p>
                  </div>
                  <div className={cn("rounded-xl p-3", row.outOfStock > 0 ? "bg-destructive/10" : "bg-muted")}>
                    <p className={cn("text-xs font-medium", row.outOfStock > 0 ? "text-destructive" : "text-muted-foreground")}>
                      Out of stock
                    </p>
                    <p
                      className={cn(
                        "text-2xl font-bold tabular-nums",
                        row.outOfStock > 0 ? "text-destructive" : "text-muted-foreground",
                      )}
                    >
                      {row.outOfStock}
                    </p>
                  </div>
                </div>
                {row.outNames.length > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    <span className="font-medium text-destructive">Reorder:</span> {row.outNames.join(", ")}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border bg-card shadow-sm md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className={cn(headClass, "w-16")}>S.No</TableHead>
                  <TableHead className={headClass}>Product category</TableHead>
                  <TableHead className={headClass}>Brand</TableHead>
                  <TableHead className={headClass}>In stock no.</TableHead>
                  <TableHead className={headClass}>Out of stock no.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((row, index) => (
                  <TableRow
                    key={row.brandId}
                    className={cn(
                      "transition-colors hover:bg-accent/40",
                      row.outOfStock > 0 && "shadow-[inset_4px_0_0_0_var(--destructive)]",
                    )}
                  >
                    <TableCell className="px-4 py-4 text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="px-4 py-4">
                      <Link
                        href={`/categories/${row.categoryId}`}
                        className="font-medium hover:text-primary hover:underline"
                      >
                        {row.category}
                      </Link>
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Link
                        href={`/categories/${row.categoryId}/brands/${row.brandId}`}
                        className="font-semibold hover:text-primary hover:underline"
                      >
                        {row.brand}
                      </Link>
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <PackageCheck className="size-4 text-success" />
                        <span className="text-lg font-bold text-success tabular-nums">{row.inStock}</span>
                        <span className="text-xs text-muted-foreground">
                          ({row.units.toLocaleString("en-IN")} units)
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "text-lg font-bold tabular-nums",
                            row.outOfStock > 0 ? "text-destructive" : "text-muted-foreground",
                          )}
                        >
                          {row.outOfStock}
                        </span>
                        {row.outNames.map((name) => (
                          <span
                            key={name}
                            className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
                          >
                            {name}
                          </span>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </>
  );
}
