import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BarChart3, ShieldCheck, Smartphone } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Admin sign in" };
export const dynamic = "force-dynamic";

const highlights = [
  { icon: BarChart3, text: "Live stock availability across every category" },
  { icon: Smartphone, text: "Update counts in seconds, right from your phone" },
  { icon: ShieldCheck, text: "Secure admin-only access" },
];

export default async function LoginPage() {
  if (await getSession()) redirect("/");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[oklch(0.13_0_0)] p-12 text-white lg:flex">
        <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 size-[28rem] rounded-full bg-red-600/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-32 size-[26rem] rounded-full bg-blue-600/20 blur-3xl" />

        <Link href="/" className="relative flex w-fit items-center gap-2 text-sm text-white/70 transition-colors hover:text-white">
          <ArrowLeft className="size-4" /> Back to inventory
        </Link>

        <div className="relative flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="AUTO AURA"
            width={280}
            height={280}
            priority
            className="drop-shadow-[0_0_60px_rgba(220,38,38,0.35)]"
          />
          <h2 className="mt-8 text-3xl font-bold tracking-tight">Inventory, under control.</h2>
          <p className="mt-2 max-w-sm text-white/60">Drive Better • Feel Better</p>
        </div>

        <ul className="relative space-y-3">
          {highlights.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm text-white/75">
              <span className="flex size-9 items-center justify-center rounded-lg bg-white/10">
                <Icon className="size-4" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
          <div className="mb-8 flex flex-col items-center gap-4 text-center">
            <Image
              src="/logo.png"
              alt="AUTO AURA"
              width={96}
              height={96}
              priority
              className="rounded-full shadow-lg shadow-black/20 lg:hidden"
              style={{ width: 96, height: 96 }}
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Sign in to manage categories, brands and stock.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
            <LoginForm />
          </div>
          <Link
            href="/"
            className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          >
            <ArrowLeft className="size-4" /> Back to inventory
          </Link>
        </div>
      </main>
    </div>
  );
}
