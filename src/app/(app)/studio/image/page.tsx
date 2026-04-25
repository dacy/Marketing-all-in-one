"use client";

import { useState } from "react";
import { Loader2, Image as ImageIcon } from "lucide-react";

export default function ImageStudioPage() {
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState<"square" | "landscape" | "portrait">("landscape");
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/generate/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspect }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setUrl(json.url);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="text-base font-semibold">Image brief</h2>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-ink-700">Describe the image</span>
          <textarea
            rows={5}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A minimalist illustration of a founder reading a sales playbook…"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-ink-700">Aspect</span>
          <div className="flex gap-2">
            {(["square", "landscape", "portrait"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAspect(a)}
                className={
                  "rounded-full border px-3 py-1 text-xs " +
                  (aspect === a
                    ? "border-transparent bg-brand-600 text-white"
                    : "border-ink-200 bg-white text-ink-700 hover:bg-ink-50")
                }
              >
                {a}
              </button>
            ))}
          </div>
        </label>
        <button
          onClick={generate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
          Generate
        </button>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <p className="text-xs text-ink-500">
          The default image generator returns a stock placeholder. Wire your image provider in{" "}
          <code>src/lib/ai/generate.ts</code> to use real generations.
        </p>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="mb-3 text-base font-semibold">Preview</h2>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="generated" className="w-full rounded-md border border-ink-200" />
        ) : (
          <div className="grid h-64 place-items-center rounded-md border border-dashed border-ink-200 text-sm text-ink-500">
            Your image will appear here.
          </div>
        )}
      </section>
    </div>
  );
}
