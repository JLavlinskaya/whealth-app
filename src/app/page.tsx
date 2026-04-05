import Link from "next/link";
import { redirect } from "next/navigation";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="absolute right-6 top-6">
        <SignedOut>
          <div className="flex gap-4">
            <Link
              href="/sign-in"
              className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Sign up
            </Link>
          </div>
        </SignedOut>
      </div>
      <h1 className="text-2xl font-semibold">whealth</h1>
      <p className="mt-2 text-neutral-600">Cycle-aware diet and exercise guidance</p>
    </main>
  );
}
