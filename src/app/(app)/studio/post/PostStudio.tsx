"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Sparkles, Calendar, Image as ImageIcon } from "lucide-react";
import { PLATFORM_META, type SocialPlatform } from "@/lib/types";
import { cn } from "@/lib/utils";

const ALL_PLATFORMS: SocialPlatform[] = [
  "linkedin",
  "instagram",
  "facebook",
  "twitter",
  "tiktok",
  "youtube",
];

export function PostStudio({ connectedPlatforms }: { connectedPlatforms: SocialPlatform[] }) {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("confident, founder-led");
  const [audience, setAudience] = useState("");
  const [cta, setCta] = useState("");
  const [platforms, setPlatforms] = useState<SocialPlatform[]>(
    connectedPlatforms.length ? connectedPlatforms : ["linkedin"],
  );
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [genLoading, setGenLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduledAt, setScheduledAt] = useState(() => {
    const t = new Date(Date.now() + 60 * 60 * 1000);
    t.setMinutes(0, 0, 0);
    return t.toISOString().slice(0, 16);
  });
  const [err, setErr] = useState<string | null>(null);

  function togglePlatform(p: SocialPlatform) {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  async function generate() {
    if (!topic.trim()) {
      setErr("Add a topic to generate from.");
      return;
    }
    setErr(null);
    setGenLoading(true);
    try {
      const res = await fetch("/api/generate/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, tone, audience, cta, platforms }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate");
      setContent(json.body);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setGenLoading(false);
    }
  }

  async function generateImage() {
    if (!topic.trim() && !content) return;
    setImgLoading(true);
    try {
      const res = await fetch("/api/generate/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic || content.slice(0, 120), aspect: "landscape" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setImageUrl(json.url);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setImgLoading(false);
    }
  }

  async function schedule() {
    if (!content.trim()) {
      setErr("Generate or write content first.");
      return;
    }
    if (platforms.length === 0) {
      setErr("Pick at least one platform.");
      return;
    }
    setErr(null);
    setScheduleLoading(true);
    try {
      const res = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          image_url: imageUrl,
          platforms,
          scheduled_at: new Date(scheduledAt).toISOString(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      router.push("/schedule");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setScheduleLoading(false);
    }
  }

  const missingPlatforms = platforms.filter((p) => !connectedPlatforms.includes(p));

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="text-base font-semibold">Brief</h2>

        <Field label="What's the post about?">
          <textarea
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. How we 3x'd webinar signups by stripping the form to one field"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Tone">
            <input
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
            />
          </Field>
          <Field label="Audience">
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="early-stage founders"
              className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
            />
          </Field>
        </div>

        <Field label="Call to action (optional)">
          <input
            value={cta}
            onChange={(e) => setCta(e.target.value)}
            placeholder="reply with your own example"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>

        <Field label="Platforms">
          <div className="flex flex-wrap gap-2">
            {ALL_PLATFORMS.map((p) => {
              const selected = platforms.includes(p);
              return (
                <button
                  type="button"
                  key={p}
                  onClick={() => togglePlatform(p)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition",
                    selected
                      ? "border-transparent bg-brand-600 text-white"
                      : "border-ink-200 bg-white text-ink-700 hover:bg-ink-50",
                  )}
                >
                  {PLATFORM_META[p].label}
                </button>
              );
            })}
          </div>
          {missingPlatforms.length > 0 && (
            <p className="mt-2 text-xs text-amber-700">
              Heads up: {missingPlatforms.map((p) => PLATFORM_META[p].label).join(", ")} not yet
              connected. Posts will queue but won't publish until you connect them in{" "}
              <a href="/accounts" className="underline">
                Accounts
              </a>
              .
            </p>
          )}
        </Field>

        <div className="flex gap-2">
          <button
            onClick={generate}
            disabled={genLoading}
            className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {genLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate
          </button>
          <button
            onClick={generateImage}
            disabled={imgLoading}
            className="inline-flex items-center gap-2 rounded-md border border-ink-200 bg-white px-4 py-2 text-sm font-medium hover:bg-ink-50 disabled:opacity-60"
          >
            {imgLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImageIcon className="h-4 w-4" />
            )}
            Add image
          </button>
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
      </section>

      <section className="space-y-4 rounded-xl border border-ink-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Draft</h2>
          {content && (
            <span className="text-xs text-ink-500">
              {content.length} chars
              {platforms.length === 1 && (
                <> · cap {PLATFORM_META[platforms[0]].max}</>
              )}
            </span>
          )}
        </div>
        <textarea
          rows={14}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Generated content will appear here. Edit freely."
          className="w-full resize-none rounded-md border border-ink-200 px-3 py-2 text-sm leading-relaxed focus:border-brand-500 focus:outline-none"
        />

        {imageUrl && (
          <div className="overflow-hidden rounded-md border border-ink-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="generated visual" className="w-full" />
          </div>
        )}

        <div className="flex flex-wrap items-end gap-3 border-t border-ink-200 pt-4">
          <Field label="Schedule for">
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="rounded-md border border-ink-200 px-3 py-2 text-sm"
            />
          </Field>
          <button
            onClick={schedule}
            disabled={scheduleLoading}
            className="inline-flex items-center gap-2 rounded-md bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-60"
          >
            {scheduleLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Calendar className="h-4 w-4" />
            )}
            Schedule
          </button>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-ink-700">{label}</span>
      {children}
    </label>
  );
}
