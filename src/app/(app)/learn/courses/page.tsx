import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Course } from "@/lib/types";

export default async function CoursesPage() {
  const supabase = createClient();
  const { data } = await supabase.from("courses").select("*").order("created_at");
  const courses = (data ?? []) as Course[];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Courses</h1>
        <p className="text-sm text-ink-600">Structured paths from positioning to paid.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <Link
            key={c.id}
            href={`/learn/courses/${c.slug}`}
            className="rounded-xl border border-ink-200 bg-white p-5 transition hover:border-brand-300"
          >
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">
              {c.level}
            </span>
            <h3 className="mt-3 text-lg font-semibold">{c.title}</h3>
            <p className="mt-1 text-sm text-ink-600">{c.summary}</p>
            <p className="mt-4 text-xs text-ink-500">{c.duration_minutes} min</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
