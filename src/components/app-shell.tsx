"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ClipboardList, LayoutGrid, LogIn, LogOut, Menu, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type Admin = { username: string } | null;

function Brand({ size = 40, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="AUTO AURA home">
      <Image
        src="/logo.png"
        alt="AUTO AURA"
        width={size}
        height={size}
        className="rounded-full"
        style={{ width: size, height: size }}
      />
      {showText && <span className="text-lg font-bold tracking-wide">AUTO AURA</span>}
    </Link>
  );
}

function NavContent({
  admin,
  onNavigate,
  onSignOut,
}: {
  admin: Admin;
  onNavigate?: () => void;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const onHome = pathname === "/" || pathname.startsWith("/categories");
  const onOverview = pathname.startsWith("/overview");

  const navItems = [
    { href: "/", label: "Product Categories", icon: LayoutGrid, active: onHome },
    { href: "/overview", label: "Quick Overview", icon: ClipboardList, active: onOverview },
  ];

  return (
    <div className="flex h-full flex-col gap-6">
      <nav className="flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, active }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:top-2 before:bottom-2 before:left-0 before:w-1 before:rounded-full before:bg-red-500"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto">
        {admin ? (
          <div className="space-y-3 rounded-xl border border-sidebar-border bg-sidebar-accent/40 p-3">
            <div className="flex items-center gap-2 text-xs text-sidebar-foreground/70">
              <ShieldCheck className="size-4 text-emerald-400" />
              <span className="truncate">{admin.username}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => {
                onNavigate?.();
                onSignOut();
              }}
            >
              <LogOut /> Sign out
            </Button>
          </div>
        ) : (
          <Link
            href="/login"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
          >
            <LogIn className="size-4" />
            Admin sign in
          </Link>
        )}
      </div>
    </div>
  );
}

export function AppShell({ admin, children }: { admin: Admin; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function signOut() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      toast.error("Could not sign out. Please try again.");
      return;
    }
    toast.success("Signed out");
    router.push("/");
    router.refresh();
  }

  // The login screen is a full-page layout of its own.
  if (pathname === "/login") return <>{children}</>;

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-sidebar p-5 text-sidebar-foreground lg:flex">
        <div className="mb-8 flex justify-center">
          <Brand size={128} showText={false} />
        </div>
        <NavContent admin={admin} onSignOut={() => setConfirmOpen(true)} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:hidden">
        <Brand size={44} />
        <Button variant="outline" size="icon" aria-label="Open menu" onClick={() => setMenuOpen(true)}>
          <Menu />
        </Button>
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 bg-sidebar p-5 text-sidebar-foreground">
          <SheetHeader className="p-0">
            <SheetTitle className="text-sidebar-foreground">AUTO AURA</SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex-1">
            <NavContent
              admin={admin}
              onNavigate={() => setMenuOpen(false)}
              onSignOut={() => setConfirmOpen(true)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          {children}
          <footer className="mt-14 border-t pt-6 text-center text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">AUTO AURA</span> · Car Accessories ·{" "}
            <span className="italic">Drive Better • Feel Better</span>
          </footer>
        </div>
      </main>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              You will need to sign in again to change categories, brands or stock.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={signOut}>Sign out</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
