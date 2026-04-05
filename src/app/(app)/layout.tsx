import type { ReactNode } from "react";
import Link from "next/link";
import { CycleParamsProvider } from "@/components/providers/CycleParamsProvider";
import { HeaderAccount } from "@/components/layout/HeaderAccount";

export default function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <Link href="/dashboard" className="text-lg font-semibold text-neutral-900">
            whealth
          </Link>
          <nav className="flex items-center gap-6" aria-label="Main navigation">
            <Link
              href="/cycle-tracking"
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
            >
              Cycle tracking
            </Link>
            <HeaderAccount />
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <CycleParamsProvider>{children}</CycleParamsProvider>
      </main>
    </div>
  );
}
