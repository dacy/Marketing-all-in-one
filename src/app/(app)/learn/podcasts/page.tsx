import { createClient } from "@/lib/supabase/server";
import type { Podcast } from "@/lib/types";

export default async function PodcastsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("podcasts")
    .select("*")
    .order("episode_number", { ascending: false });
  const podcasts = (data ?? []) as Podcast[];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Podcasts</h1>
        <p className="text-sm text-ink-600">Operator interviews and weekly tactics.</p>
      </div>

      <div className="space-y-3">
        {podcasts.map((p) => (
          <div key={p.id} className="rounded-xl border border-ink-200 bg-white p-5">
            <p className="text-xs text-ink-500">
              Episode {p.episode_number} · {p.duration_minutes} min · Hosted by {p.host}
            </p>
            <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
            <p className="mt-1 text-sm text-ink-600">{p.description}</p>
            {p.audio_url && (
              <audio controls className="mt-3 w-full" preload="none">
                <source src={p.audio_url} />
              </audio>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
