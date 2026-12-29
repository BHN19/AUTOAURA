"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Clock, Loader2, SearchX, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DeleteBar } from "@/components/delete-bar";
import { SearchField } from "@/components/search-field";
import { EmptyState } from "@/components/states";
import { cn } from "@/lib/utils";

type Product = { id: string; name: string; quantity: number; updatedAt: string };
type Filter = "all" | "in" | "out";

const updatedFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

function formatUpdated(iso: string) {
  return updatedFormat.format(new Date(iso));
}
type Mode = "add" | "sold";

const MAX_COUNT = 1_000_000;

function parseCount(value: string): { ok: true; quantity: number } | { ok: false; message: string } {
  const text = value.trim();
  if (!text) return { ok: false, message: "Enter a number" };
  if (!/^\d+$/.test(text)) return { ok: false, message: "Enter a positive whole number" };
  const quantity = Number(text);
  if (quantity <= 0) return { ok: false, message: "Enter a number greater than zero" };
  if (quantity > MAX_COUNT) return { ok: false, message: `Maximum ${MAX_COUNT.toLocaleString()}` };
  return { ok: true, quantity };
}

const headClass = "px-4 py-3 text-xs font-semibold tracking-wide uppercase";

export function StockTable({
  products,
  isAdmin,
  emptyAction,
  deleteEndpoint,
}: {
  products: Product[];
  isAdmin: boolean;
  emptyAction?: React.ReactNode;
  deleteEndpoint: string;
}) {
  const router = useRouter();
  const [counts, setCounts] = useState<Record<string, { base: number; value: number }>>({});
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  if (products.length === 0) {
    return (
      <EmptyState
        title="No products yet"
        description={
          isAdmin
            ? "Add the first product for this brand to start tracking stock."
            : "No products have been added for this brand yet."
        }
        action={isAdmin ? emptyAction : undefined}
      />
    );
  }

  const validSelected = selected.filter((id) => products.some((p) => p.id === id));
  const allSelected = validSelected.length === products.length;

  // Serial numbers follow the original order, even while searching or filtering.
  const serialOf = Object.fromEntries(products.map((p, index) => [p.id, index + 1]));
  const inStockCount = products.filter((p) => quantityOf(p) > 0).length;
  const text = query.trim().toLowerCase();
  const visible = products.filter((p) => {
    const quantity = quantityOf(p);
    if (filter === "in" && quantity === 0) return false;
    if (filter === "out" && quantity > 0) return false;
    return !text || p.name.toLowerCase().includes(text);
  });

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }

  function setError(key: string, message: string) {
    setErrors((current) => ({ ...current, [key]: message }));
  }

  async function submit(product: Product, mode: Mode) {
    const key = `${mode}:${product.id}`;
    const parsed = parseCount(inputs[key] ?? "");
    if (!parsed.ok) return setError(key, parsed.message);

    setPending((current) => ({ ...current, [key]: true }));
    setError(key, "");
    try {
      const response = await fetch(
        `/api/products/${product.id}/${mode === "add" ? "add-stock" : "sold-stock"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity: parsed.quantity }),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data.error ?? "Could not update stock";
        setError(key, message);
        toast.error(message);
        return;
      }
      setCounts((current) => ({
        ...current,
        [product.id]: { base: product.quantity, value: data.product.quantity },
      }));
      setInputs((current) => ({ ...current, [key]: "" }));
      toast.success(
        mode === "add"
          ? `${product.name}: ${data.previousQuantity} + ${parsed.quantity} = ${data.product.quantity}`
          : `${product.name}: ${data.previousQuantity} − ${parsed.quantity} sold = ${data.product.quantity}`,
      );
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setPending((current) => ({ ...current, [key]: false }));
    }
  }

  function countControl(product: Product, mode: Mode, fullWidth = false) {
    const key = `${mode}:${product.id}`;
    return (
      <div className="flex items-start gap-2">
        <div className={cn(fullWidth && "min-w-0 flex-1")}>
          <Input
            inputMode="numeric"
            placeholder="0"
            aria-label={`${mode === "add" ? "Add count" : "Sold count"} for ${product.name}`}
            aria-invalid={errors[key] ? true : undefined}
            className={cn("h-10 sm:h-9", fullWidth ? "w-full" : "w-20 sm:w-28")}
            value={inputs[key] ?? ""}
            disabled={pending[key]}
            onChange={(event) => {
              setInputs((current) => ({ ...current, [key]: event.target.value }));
              setError(key, "");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit(product, mode);
            }}
          />
          {errors[key] && <p className="mt-1 max-w-40 text-xs text-destructive">{errors[key]}</p>}
        </div>
        <Button
          size="lg"
          variant={mode === "add" ? "default" : "outline"}
          className={cn("h-10 sm:h-9", fullWidth && "w-24 shrink-0")}
          disabled={pending[key]}
          onClick={() => submit(product, mode)}
        >
          {pending[key] ? (
            <Loader2 className="animate-spin" />
          ) : mode === "add" ? (
            <Check />
          ) : (
            <ShoppingCart />
          )}
          {mode === "add" ? "Apply" : "Sold"}
        </Button>
      </div>
    );
  }

  function countCell(product: Product, mode: Mode) {
    return <TableCell className="px-4 py-4 align-top">{countControl(product, mode)}</TableCell>;
  }

  // The optimistic value only applies until the server sends a newer count.
  function quantityOf(product: Product) {
    const override = counts[product.id];
    return override && override.base === product.quantity ? override.value : product.quantity;
  }

  function stockBadge(quantity: number) {
    return (
      <Badge
        variant="secondary"
        className={quantity > 0 ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}
      >
        {quantity > 0 ? "In stock" : "Out of stock"}
      </Badge>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <SearchField value={query} onChange={setQuery} placeholder="Search products…" />
        <div className="flex items-center gap-1.5 rounded-xl border bg-card p-1 shadow-sm">
          {(
            [
              ["all", "All", products.length],
              ["in", "In stock", inStockCount],
              ["out", "Out of stock", products.length - inStockCount],
            ] as const
          ).map(([value, label, count]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all",
                filter === value
                  ? "bg-[oklch(0.16_0_0)] text-white shadow"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  filter === value ? "bg-white/20" : "bg-muted",
                )}
              >
                {count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {isAdmin && (
        <DeleteBar
          ids={validSelected}
          names={products.filter((p) => validSelected.includes(p.id)).map((p) => p.name)}
          total={products.length}
          noun="product"
          endpoint={deleteEndpoint}
          warning="Their stock counts and history will be deleted too."
          onSelectAll={() => setSelected(products.map((p) => p.id))}
          onClear={() => setSelected([])}
        />
      )}

      {visible.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <SearchX className="mb-3 size-8 text-muted-foreground" />
          <p className="font-semibold">No products match</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different search or filter.</p>
        </div>
      )}

      <div className={cn("space-y-3 md:hidden", visible.length === 0 && "hidden")}>
        {isAdmin && (
          <label className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 cursor-pointer accent-primary"
              checked={allSelected}
              onChange={() => setSelected(allSelected ? [] : products.map((p) => p.id))}
            />
            Select all
          </label>
        )}
        {visible.map((product) => {
          const serial = serialOf[product.id];
          const quantity = quantityOf(product);
          const checked = validSelected.includes(product.id);
          return (
            <div
              key={product.id}
              className={cn(
                "rounded-2xl border bg-card p-4 shadow-sm",
                checked && "border-primary ring-2 ring-primary/30",
              )}
            >
              <div className="flex items-start gap-3">
                {isAdmin && (
                  <input
                    type="checkbox"
                    className="mt-1 size-4 cursor-pointer accent-primary"
                    checked={checked}
                    onChange={() => toggle(product.id)}
                    aria-label={`Select ${product.name}`}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">#{serial}</p>
                  <p className="truncate text-base font-semibold">{product.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" /> {formatUpdated(product.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`text-2xl leading-none font-bold tabular-nums ${
                      quantity > 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {quantity}
                  </span>
                  {stockBadge(quantity)}
                </div>
              </div>
              {isAdmin && (
                <div className="mt-4 space-y-3 border-t pt-4">
                  <div>
                    <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Add count
                    </p>
                    {countControl(product, "add", true)}
                  </div>
                  <div>
                    <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Sold count
                    </p>
                    {countControl(product, "sold", true)}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          "hidden overflow-x-auto rounded-2xl border bg-card shadow-sm md:block",
          visible.length === 0 && "md:hidden",
        )}
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/60 hover:bg-muted/60">
              {isAdmin && (
                <TableHead className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="size-4 cursor-pointer accent-primary"
                    checked={allSelected}
                    onChange={() => setSelected(allSelected ? [] : products.map((p) => p.id))}
                    aria-label="Select all products"
                  />
                </TableHead>
              )}
              <TableHead className={cn(headClass, "w-16")}>S.No</TableHead>
              <TableHead className={headClass}>Product name</TableHead>
              <TableHead className={headClass}>Available count</TableHead>
              {isAdmin && (
                <>
                  <TableHead className={headClass}>Add count</TableHead>
                  <TableHead className={headClass}>Sold count</TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((product) => {
              const serial = serialOf[product.id];
              const quantity = quantityOf(product);
              const checked = validSelected.includes(product.id);
              return (
                <TableRow
                  key={product.id}
                  data-state={checked ? "selected" : undefined}
                  className={cn("transition-colors hover:bg-accent/40", checked && "bg-accent/60")}
                >
                  {isAdmin && (
                    <TableCell className="px-4 py-4 align-top">
                      <input
                        type="checkbox"
                        className="mt-2 size-4 cursor-pointer accent-primary"
                        checked={checked}
                        onChange={() => toggle(product.id)}
                        aria-label={`Select ${product.name}`}
                      />
                    </TableCell>
                  )}
                  <TableCell className="px-4 py-4 text-muted-foreground">{serial}</TableCell>
                  <TableCell className="px-4 py-4">
                    <p className="font-medium">{product.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="size-3" /> {formatUpdated(product.updatedAt)}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-lg font-semibold tabular-nums ${
                          quantity > 0 ? "text-success" : "text-destructive"
                        }`}
                      >
                        {quantity}
                      </span>
                      {stockBadge(quantity)}
                    </div>
                  </TableCell>
                  {isAdmin && (
                    <>
                      {countCell(product, "add")}
                      {countCell(product, "sold")}
                    </>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
