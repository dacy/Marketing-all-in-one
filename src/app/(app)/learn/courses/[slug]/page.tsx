import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Course, Lesson } from "@/lib/types";

export default async function CourseDetail({ params }: { params: { slug: string } }) {
  const supabase = createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", params.slug)
    .maybeSingle();
  if (!course) notFound();

  const { data: lessons } = await supabase
    .from("lessons")
    .select("*")
    .eq("course_id", (course as Course).id)
    .order("position");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: progress } = user
    ? await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id)
    : { data: [] };
  const completed = new Set((progress ?? []).map((p: { lesson_id: string }) => p.lesson_id));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/learn/courses" className="text-sm text-brand-700 hover:underline">
        ← All courses
      </Link>
      <div>
        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800">
          {(course as Course).level}
        </span>
        <h1 className="mt-3 text-3xl font-semibold">{(course as Course).title}</h1>
        <p className="mt-2 text-ink-600">{(course as Course).summary}</p>
      </div>

      <ol className="space-y-2">
        {((lessons ?? []) as Lesson[]).map((l) => (
          <li
            key={l.id}
            className="flex items-start gap-3 rounded-xl border border-ink-200 bg-white p-4"
          >
            <span
              className={
                "mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full text-xs font-semibold " +
                (completed.has(l.id) ? "bg-emerald-500 text-white" : "bg-ink-100 text-ink-700")
              }
            >
              {completed.has(l.id) ? "✓" : l.position}
            </span>
            <div>
              <h3 className="text-sm font-semibold">{l.title}</h3>
              <p className="mt-1 whitespace-pre-line text-sm text-ink-600">{l.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
