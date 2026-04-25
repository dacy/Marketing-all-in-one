"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plug, Trash2, CheckCircle2 } from "lucide-react";
import { PLATFORM_META, type SocialAccount, type SocialPlatform } from "@/lib/types";
import { formatDate, cn } from "@/lib/utils";

const ALL: SocialPlatform[] = ["linkedin", "instagram", "facebook", "twitter", "tiktok", "youtube"];

export function AccountsManager({ initial }: { initial: SocialAccount[] }) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(initial);
  const [openPlatform, setOpenPlatform] = useState<SocialPlatform | null>(null);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function connect(platform: SocialPlatform) {
    if (!name.trim()) {
      setErr("Account name is required.");
      return;
    }
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/social/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, account_name: name, account_handle: handle }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setAccounts((prev) => [json.account, ...prev]);
      setOpenPlatform(null);
      setName("");
      setHandle("");
      router.refresh();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function disconnect(id: string) {
    if (!confirm("Disconnect this account?")) return;
    const res = await fetch(`/api/social/${id}`, { method: "DELETE" });
    if (res.ok) {
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Connected accounts</h1>
        <p className="text-sm text-ink-600">
          Each user's accounts are scoped to their own workspace via Supabase RLS.
        </p>
      </div>

      <section className="rounded-xl border border-ink-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold">Available platforms</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ALL.map((p) => {
            const connected = accounts.some((a) => a.platform === p);
            return (
              <div key={p} className="rounded-lg border border-ink-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <span className={cn("inline-block h-2.5 w-2.5 rounded-full", PLATFORM_META[p].color)} />
                    {PLATFORM_META[p].label}
                  </span>
                  {connected && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                </div>
                <p className="mt-1 text-xs text-ink-500">Max {PLATFORM_META[p].max} chars/post</p>
                <button
                  onClick={() => {
                    setOpenPlatform(p);
                    setErr(null);
                  }}
                  className="mt-3 inline-flex items-center gap-1 rounded-md bg-ink-900 px-3 py-1 text-xs font-medium text-white hover:bg-ink-800"
                >
                  <Plug className="h-3 w-3" />
                  Connect
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-ink-500">
          Real OAuth flows for each platform are stubbed in{" "}
          <code>src/lib/social/providers.ts</code>. Add your client ID/secret in{" "}
          <code>.env.local</code> and replace the mock <code>publish()</code> with real API calls
          when ready.
        </p>
      </section>

      <section className="rounded-xl border border-ink-200 bg-white">
        <header className="border-b border-ink-200 px-5 py-3">
          <h2 className="text-sm font-semibold">Your connected accounts</h2>
        </header>
        {accounts.length === 0 ? (
          <div className="p-6 text-center text-sm text-ink-600">
            No accounts connected yet.
          </div>
        ) : (
          <ul className="divide-y divide-ink-200">
            {accounts.map((a) => (
              <li key={a.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium">
                    {PLATFORM_META[a.platform].label}
                    <span className="ml-2 text-ink-500">{a.account_name}</span>
                    {a.account_handle && (
                      <span className="ml-2 text-ink-500">@{a.account_handle}</span>
                    )}
                  </p>
                  <p className="text-xs text-ink-500">Connected {formatDate(a.connected_at)}</p>
                </div>
                <button
                  onClick={() => disconnect(a.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Disconnect
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {openPlatform && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl border border-ink-200 bg-white p-5">
            <h3 className="text-base font-semibold">
              Connect {PLATFORM_META[openPlatform].label}
            </h3>
            <p className="mt-1 text-xs text-ink-500">
              For local dev, fill in a label and handle. In production this will trigger
              the platform's OAuth flow.
            </p>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-700">Account name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My LinkedIn"
                  className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-700">Handle</span>
                <input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="yourname"
                  className="w-full rounded-md border border-ink-200 px-3 py-2 text-sm"
                />
              </label>
              {err && <p className="text-sm text-red-600">{err}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setOpenPlatform(null)}
                  className="rounded-md border border-ink-200 px-3 py-1.5 text-sm hover:bg-ink-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => connect(openPlatform)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
