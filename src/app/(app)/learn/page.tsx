import Link from "next/link";
import { ArrowRight, BookOpen, Headphones, Newspaper } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Article, Course, Podcast } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default async function LearnHub() {
  const supabase = createClient();
  const [{ data: courses }, { data: articles }, { data: podcasts }] = await Promise.all([
    supabase.from("courses").select("*").limit(3),
    supabase
      .from("articles")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("podcasts")
      .select("*")
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Learn</h1>
        <p className="text-sm text-ink-600">
          Courses, articles, and podcasts to level up your marketing.
        </p>
      </div>

      <Section
        title="Courses"
        icon={<BookOpen className="h-4 w-4" />}
        href="/learn/courses"
      >
        {(courses ?? []).map((c) => (
          <CourseCard key={c.id} course={c as Course} />
        ))}
      </Section>

      <Section
        title="Articles"
        icon={<Newspaper className="h-4 w-4" />}
        href="/learn/articles"
      >
        {(articles ?? []).map((a) => (
          <ArticleCard key={a.id} article={a as Article} />
        ))}
      </Section>

      <Section
        title="Podcasts"
        icon={<Headphones className="h-4 w-4" />}
        href="/learn/podcasts"
      >
        {(podcasts ?? []).map((p) => (
          <PodcastCard key={p.id} podcast={p as Podcast} />
        ))}
      </Section>
    </div>
  );
}

function Section({
  title,
  icon,
  href,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <header className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-100 text-brand-700">
            {icon}
          </span>
          {title}
        </h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm text-brand-700 hover:underline">
          See all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{children}</div>
    </section>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Link
      href={`/learn/courses/${course.slug}`}
      className="rounded-xl border border-ink-200 bg-white p-4 transition hover:border-brand-300"
    >
      <span className="text-xs uppercase tracking-wide text-ink-500">{course.level}</span>
      <h3 className="mt-1 text-base font-semibold">{course.title}</h3>
      <p className="mt-1 text-sm text-ink-600 line-clamp-2">{course.summary}</p>
      <p className="mt-3 text-xs text-ink-500">{course.duration_minutes} min</p>
    </Link>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/learn/articles/${article.slug}`}
      className="rounded-xl border border-ink-200 bg-white p-4 transition hover:border-brand-300"
    >
      <span className="text-xs text-ink-500">{formatDate(article.published_at)} · {article.read_minutes} min read</span>
      <h3 className="mt-1 text-base font-semibold">{article.title}</h3>
      <p className="mt-1 text-sm text-ink-600 line-clamp-2">{article.excerpt}</p>
      <p className="mt-3 text-xs text-ink-500">By {article.author}</p>
    </Link>
  );
}

function PodcastCard({ podcast }: { podcast: Podcast }) {
  return (
    <div className="rounded-xl border border-ink-200 bg-white p-4">
      <span className="text-xs text-ink-500">Ep. {podcast.episode_number} · {podcast.duration_minutes} min</span>
      <h3 className="mt-1 text-base font-semibold">{podcast.title}</h3>
      <p className="mt-1 text-sm text-ink-600 line-clamp-2">{podcast.description}</p>
      <p className="mt-3 text-xs text-ink-500">Hosted by {podcast.host}</p>
      {podcast.audio_url && (
        <audio controls className="mt-3 w-full" preload="none">
          <source src={podcast.audio_url} />
        </audio>
      )}
    </div>
  );
}
