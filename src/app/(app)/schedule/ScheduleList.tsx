"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, Trash2, Send } from "lucide-react";
import { PlatformBadge } from "@/components/PlatformBadge";
import { EmptyState } from "@/components/EmptyState";
import { formatDateTime, relativeTime } from "@/lib/utils";
import type { ScheduledPost, PostStatus } from "@/lib/types";

const STATUS_COLOR: Record<PostStatus, string> = {
  draft: "bg-ink-200 text-ink-700",
  scheduled: "bg-amber-100 text-amber-800",
  publishing: "bg-blue-100 text-blue-800",
  published: "bg-emerald-100 text-emerald-800",
  failed: "bg-red-100 text-red-800",
};

export function ScheduleList({ initial }: { initial: ScheduledPost[] }) {
  const router = useRouter();
  const [posts, setPosts] = useState(initial);
  const [filter, setFilter] = useState<"all" | PostStatus>("all");
  const filtered = filter === "all" ? posts : posts.filter((p) => p.status === filter);

  async function remove(id: string) {
    const ok = confirm("Delete this scheduled post?");
    if (!ok) return;
    const res = await fetch(`/api/schedule/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== id));
    }
  }

  async function publishNow(id: string) {
    const res = await fetch(`/api/schedule/${id}/publish`, { method: "POST" });
    if (res.ok) {
      router.refresh();
    } else {
      const json = await res.json().catch(() => ({}));
      alert(json.error || "Failed to publish");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Schedule</h1>
          <p className="text-sm text-ink-600">Your queue across every connected platform.</p>
        </div>
        <Link
          href="/studio/post"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          New post
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "scheduled", "publishing", "published", "failed", "draft"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={
              "rounded-full border px-3 py-1 text-xs " +
              (filter === f
                ? "border-transparent bg-ink-900 text-white"
                : "border-ink-200 bg-white text-ink-700 hover:bg-ink-50")
            }
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No posts here"
          body="Draft a post in the studio to add it to the queue."
          cta={{ href: "/studio/post", label: "Create one" }}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((p) => (
            <li
              key={p.id}
              className="rounded-xl border border-ink-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-ink-500">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{formatDateTime(p.scheduled_at)}</span>
                    <span>·</span>
                    <span>{relativeTime(p.scheduled_at)}</span>
                    <span
                      className={
                        "ml-1 rounded-full px-2 py-0.5 text-[10px] font-medium " +
                        STATUS_COLOR[p.status]
                      }
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink-800 line-clamp-4">
                    {p.content}
                  </p>
                  {p.image_url && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={p.image_url}
                      alt=""
                      className="mt-3 h-28 w-44 rounded-md border border-ink-200 object-cover"
                    />
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.platforms.map((pl) => (
                      <PlatformBadge key={pl} platform={pl} />
                    ))}
                  </div>
                  {p.error && (
                    <p className="mt-2 text-xs text-red-600">{p.error}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  {(p.status === "scheduled" || p.status === "draft" || p.status === "failed") && (
                    <button
                      onClick={() => publishNow(p.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-2 py-1 text-xs text-ink-700 hover:bg-ink-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Publish now
                    </button>
                  )}
                  <button
                    onClick={() => remove(p.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
