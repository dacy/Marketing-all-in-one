"use client";

import { useState } from "react";
import { Loader2, FileText } from "lucide-react";

export default function ArticleStudioPage() {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [keywords, setKeywords] = useState("");
  const [wordCount, setWordCount] = useState(800);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/generate/article", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          audience,
          keywords: keywords
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          wordCount,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setBody(json.body);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[360px_1fr]">
      <section className="space-y-4 rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="text-base font-semibold">Article brief</h2>
        <Field label="Topic">
          <textarea
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Audience">
          <input
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            placeholder="seed-stage B2B SaaS founders"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Keywords (comma separated)">
          <input
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="positioning, ICP, message-market fit"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        <Field label={`Word count (${wordCount})`}>
          <input
            type="range"
            min={400}
            max={2000}
            step={100}
            value={wordCount}
            onChange={(e) => setWordCount(parseInt(e.target.value))}
            className="w-full"
          />
        </Field>
        <button
          onClick={generate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
          Generate article
        </button>
        {err && <p className="text-sm text-red-600">{err}</p>}
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Draft</h2>
        <textarea
          rows={28}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Your article will appear here. Edit freely."
          className="w-full resize-none rounded-md border border-ink-200 px-3 py-2 font-mono text-xs leading-relaxed focus:border-brand-500 focus:outline-none"
        />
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
