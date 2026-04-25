"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { Profile } from "@/lib/types";

export function SettingsForm({
  profile,
  email,
}: {
  profile: Profile | null;
  email: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(profile?.full_name ?? "");
  const [industry, setIndustry] = useState(profile?.industry ?? "");
  const [voice, setVoice] = useState(profile?.brand_voice ?? "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: name,
          industry,
          brand_voice: voice,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMsg("Saved.");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-ink-600">Tune your workspace defaults and brand voice.</p>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-xl border border-ink-200 bg-white p-5">
        <Field label="Email">
          <input
            value={email}
            disabled
            className="w-full rounded-md border border-ink-200 bg-ink-50 px-3 py-2 text-sm text-ink-600"
          />
        </Field>
        <Field label="Full name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Industry">
          <input
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="e.g. B2B SaaS, DTC apparel, coaching"
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        <Field label="Brand voice">
          <textarea
            rows={5}
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            placeholder="Plainspoken. Witty but not cute. Specific, numbers-led, no filler."
            className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
          />
        </Field>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save
        </button>
      </form>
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
