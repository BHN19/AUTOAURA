import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border bg-card px-6 py-20 text-center">
      <p className="text-5xl font-bold text-primary">404</p>
      <h1 className="mt-3 text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        The category, brand or page you are looking for does not exist.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
        Back to categories
      </Link>
    </div>
  );
}
