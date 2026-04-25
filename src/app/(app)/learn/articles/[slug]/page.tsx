import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Article } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default async function ArticleDetail({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("articles")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle();
  if (!data) notFound();
  const a = data as Article;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link href="/learn/articles" className="text-sm text-brand-700 hover:underline">
        ← All articles
      </Link>
      <header>
        <p className="text-xs text-ink-500">
          {formatDate(a.published_at)} · {a.read_minutes} min read · {a.author}
        </p>
        <h1 className="mt-2 text-3xl font-semibold">{a.title}</h1>
        <p className="mt-2 text-lg text-ink-600">{a.excerpt}</p>
      </header>
      <div className="prose-app whitespace-pre-line rounded-xl border border-ink-200 bg-white p-6 text-ink-800">
        {a.body}
      </div>
    </article>
  );
}
