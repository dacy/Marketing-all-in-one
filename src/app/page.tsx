import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Sparkles, Plug } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-white via-brand-50 to-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">G</span>
          GTM Studio
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/login" className="text-ink-700 hover:text-ink-900">Log in</Link>
          <Link
            href="/signup"
            className="rounded-lg bg-ink-900 px-3 py-1.5 text-white hover:bg-ink-800"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-6 pt-16 pb-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-800">
          <Sparkles className="h-3 w-3" /> Learn + ship marketing in one place
        </span>
        <h1 className="mt-6 text-5xl font-semibold tracking-tight text-ink-900">
          Go to market like the operators you wish you were.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-600">
          Courses, articles, and podcasts to teach you modern marketing — paired with an
          AI studio that drafts posts, generates images, and schedules content across
          LinkedIn, Instagram, Facebook, and more.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Start free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg border border-ink-200 bg-white px-5 py-2.5 text-sm font-medium hover:bg-ink-50"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-6 pb-24 md:grid-cols-2 lg:grid-cols-4">
        <Feature
          icon={<BookOpen className="h-5 w-5" />}
          title="Learn"
          body="Curated courses, deep-dive articles, and weekly podcasts on positioning, paid, content, and lifecycle."
        />
        <Feature
          icon={<Sparkles className="h-5 w-5" />}
          title="Studio"
          body="Generate posts, images, and full articles in your brand voice. Iterate until it's a yes."
        />
        <Feature
          icon={<Calendar className="h-5 w-5" />}
          title="Schedule"
          body="Queue posts to run automatically across every connected platform. One calendar, full control."
        />
        <Feature
          icon={<Plug className="h-5 w-5" />}
          title="Connect"
          body="LinkedIn, Instagram, Facebook, X, TikTok, YouTube — connect once, post everywhere."
        />
      </section>

      <footer className="border-t border-ink-200/60 bg-white/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sm text-ink-500">
          <span>© {new Date().getFullYear()} GTM Studio</span>
          <span>Built with Next.js, Supabase, and Claude.</span>
        </div>
      </footer>
    </main>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border border-ink-200/60 bg-white p-5 shadow-sm">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-100 text-brand-700">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-ink-600">{body}</p>
    </div>
  );
}
