import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Plug, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PlatformBadge } from "@/components/PlatformBadge";
import { formatDateTime } from "@/lib/utils";
import type { ScheduledPost, SocialAccount } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: posts }, { data: accounts }, { count: courseCount }] = await Promise.all([
    supabase
      .from("scheduled_posts")
      .select("*")
      .order("scheduled_at", { ascending: true })
      .limit(5),
    supabase.from("social_accounts").select("*").limit(10),
    supabase.from("courses").select("id", { count: "exact", head: true }),
  ]);

  const upcoming = (posts ?? []) as ScheduledPost[];
  const connected = (accounts ?? []) as SocialAccount[];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-ink-600">
          Your learning, your queue, your accounts — all in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Stat
          icon={<Calendar className="h-4 w-4" />}
          label="Posts in queue"
          value={upcoming.filter((p) => p.status === "scheduled").length}
          href="/schedule"
        />
        <Stat
          icon={<Plug className="h-4 w-4" />}
          label="Connected accounts"
          value={connected.length}
          href="/accounts"
        />
        <Stat
          icon={<BookOpen className="h-4 w-4" />}
          label="Courses available"
          value={courseCount ?? 0}
          href="/learn/courses"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl border border-ink-200 bg-white">
          <header className="flex items-center justify-between border-b border-ink-200 px-5 py-3">
            <h2 className="text-sm font-semibold">Upcoming posts</h2>
            <Link href="/schedule" className="text-xs text-brand-700 hover:underline">
              See all
            </Link>
          </header>
          <div className="divide-y divide-ink-200">
            {upcoming.length === 0 && (
              <div className="p-6 text-center text-sm text-ink-600">
                Nothing scheduled.{" "}
                <Link href="/studio/post" className="text-brand-700 hover:underline">
                  Draft a post
                </Link>
                .
              </div>
            )}
            {upcoming.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">
                    {p.content.slice(0, 90)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">
                    {formatDateTime(p.scheduled_at)} · {p.status}
                  </p>
                </div>
                <div className="ml-4 flex flex-wrap gap-1">
                  {p.platforms.map((pl) => (
                    <PlatformBadge key={pl} platform={pl} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <ShortcutCard
            icon={<Sparkles className="h-4 w-4" />}
            title="Draft something"
            body="Generate a post, image, or article."
            href="/studio"
          />
          <ShortcutCard
            icon={<Plug className="h-4 w-4" />}
            title="Connect a platform"
            body="LinkedIn, Instagram, Facebook, X, more."
            href="/accounts"
          />
          <ShortcutCard
            icon={<BookOpen className="h-4 w-4" />}
            title="Keep learning"
            body="Pick up where you left off in a course."
            href="/learn"
          />
        </section>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-ink-200 bg-white p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
    >
      <div className="flex items-center gap-2 text-xs text-ink-500">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-100 text-brand-700">
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-3 text-2xl font-semibold text-ink-900">{value}</p>
    </Link>
  );
}

function ShortcutCard({
  icon,
  title,
  body,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border border-ink-200 bg-white p-4 transition hover:border-brand-300"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-md bg-brand-100 text-brand-700">
          {icon}
        </span>
        <div>
          <p className="text-sm font-semibold text-ink-900">{title}</p>
          <p className="text-xs text-ink-600">{body}</p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 text-ink-400" />
    </Link>
  );
}
