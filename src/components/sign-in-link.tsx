import Link from "next/link";
import { LogIn } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SignInLink() {
  return (
    <Link
      href="/login"
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-10 bg-white text-black shadow-md hover:bg-white/90",
      )}
    >
      <LogIn /> Admin sign in to edit
    </Link>
  );
}
