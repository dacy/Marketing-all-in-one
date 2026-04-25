import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Article } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default async function ArticlesPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("articles")
    .select("*")
    .order("published_at", { ascending: false });
  const articles = (data ?? []) as Article[];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Articles</h1>
        <p className="text-sm text-ink-600">Deep dives on growth, content, and positioning.</p>
      </div>

      <div className="space-y-3">
        {articles.map((a) => (
          <Link
            key={a.id}
            href={`/learn/articles/${a.slug}`}
            className="block rounded-xl border border-ink-200 bg-white p-5 transition hover:border-brand-300"
          >
            <div className="flex items-center gap-2 text-xs text-ink-500">
              <span>{formatDate(a.published_at)}</span>
              <span>·</span>
              <span>{a.read_minutes} min read</span>
              <span>·</span>
              <span>{a.author}</span>
            </div>
            <h3 className="mt-2 text-lg font-semibold">{a.title}</h3>
            <p className="mt-1 text-sm text-ink-600">{a.excerpt}</p>
            {a.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {a.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-ink-100 px-2 py-0.5 text-xs text-ink-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
