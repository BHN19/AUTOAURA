"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function DeleteBar({
  ids,
  names,
  total,
  noun,
  endpoint,
  warning,
  onSelectAll,
  onClear,
}: {
  ids: string[];
  names: string[];
  total: number;
  noun: string;
  endpoint: string;
  warning?: string;
  onSelectAll: () => void;
  onClear: () => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (ids.length === 0) return null;

  const label = ids.length === 1 ? noun : `${noun}s`;
  const preview = names.slice(0, 5).join(", ") + (names.length > 5 ? `, +${names.length - 5} more` : "");

  async function confirmDelete() {
    setDeleting(true);
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast.error(data.error ?? "Could not delete. Please try again.");
        return;
      }
      toast.success(`Deleted ${data.deleted} ${data.deleted === 1 ? noun : `${noun}s`}`);
      setOpen(false);
      onClear();
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm">
        <p className="text-sm font-medium">
          {ids.length} {label} selected
        </p>
        <div className="flex items-center gap-2">
          {ids.length < total && (
            <Button variant="outline" size="sm" onClick={onSelectAll}>
              Select all
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onClear}>
            Clear
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
            <Trash2 /> Delete
          </Button>
        </div>
      </div>

      <AlertDialog open={open} onOpenChange={(next) => !deleting && setOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {ids.length} {label}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {preview}. {warning} This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button variant="destructive" disabled={deleting} onClick={confirmDelete}>
              {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
