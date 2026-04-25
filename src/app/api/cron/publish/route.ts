import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { publish } from "@/lib/social/providers";
import type { ScheduledPost, SocialAccount } from "@/lib/types";

// Triggered by Vercel Cron / Supabase scheduled function / GitHub Action.
// Picks up any post whose scheduled_at <= now and status = 'scheduled', then
// fans it out across the user's connected platforms.
//
// Auth: caller must send `Authorization: Bearer ${CRON_SECRET}`.
// Vercel Cron sends GET; manual / Supabase scheduled triggers can use POST.
export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}

async function handle(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createServiceClient();
  const now = new Date().toISOString();

  const { data: due, error } = await admin
    .from("scheduled_posts")
    .select("*")
    .eq("status", "scheduled")
    .lte("scheduled_at", now)
    .limit(50);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const processed: { id: string; status: string }[] = [];

  for (const row of (due ?? []) as ScheduledPost[]) {
    await admin
      .from("scheduled_posts")
      .update({ status: "publishing", updated_at: new Date().toISOString() })
      .eq("id", row.id);

    const { data: accounts } = await admin
      .from("social_accounts")
      .select("*")
      .eq("user_id", row.user_id)
      .in("platform", row.platforms);
    const accountList = (accounts ?? []) as SocialAccount[];

    const results: Record<string, unknown> = {};
    let anyOk = false;
    let anyFailed = false;

    for (const platform of row.platforms) {
      const account = accountList.find((a) => a.platform === platform);
      if (!account) {
        results[platform] = { ok: false, error: "no connected account" };
        anyFailed = true;
        continue;
      }
      try {
        const r = await publish({
          platform,
          accountId: account.id,
          accountHandle: account.account_handle,
          accessToken: account.access_token ?? null,
          content: row.content,
          imageUrl: row.image_url,
        });
        results[platform] = r;
        if (r.ok) anyOk = true;
        else anyFailed = true;
      } catch (e: any) {
        results[platform] = { ok: false, error: e.message };
        anyFailed = true;
      }
    }

    const status = anyOk ? "published" : "failed";
    await admin
      .from("scheduled_posts")
      .update({
        status,
        publish_results: results,
        error: anyFailed && !anyOk ? "all platforms failed" : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);

    processed.push({ id: row.id, status });
  }

  return NextResponse.json({ processed, count: processed.length });
}
