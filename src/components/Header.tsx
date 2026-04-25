import Link from "next/link";
import { LogOut } from "lucide-react";
import type { Profile } from "@/lib/types";

export function Header({ profile, email }: { profile: Profile | null; email: string }) {
  const name = profile?.full_name || email.split("@")[0];
  const initial = (name || "U").charAt(0).toUpperCase();

  return (
    <header className="flex h-14 items-center justify-between border-b border-ink-200 bg-white px-5">
      <div className="text-sm text-ink-600">
        Welcome back, <span className="font-medium text-ink-900">{name}</span>
      </div>
      <div className="flex items-center gap-3">
        <Link
          href="/studio/post"
          className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          New post
        </Link>
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-200 text-sm font-medium text-ink-700">
            {initial}
          </span>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="rounded-md p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-800"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
