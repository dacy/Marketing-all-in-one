import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { publish } from "@/lib/social/providers";
import type { ScheduledPost, SocialAccount } from "@/lib/types";

export async function POST(_request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { data: post } = await supabase
    .from("scheduled_posts")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();
  if (!post) return NextResponse.json({ error: "not found" }, { status: 404 });
  const p = post as ScheduledPost;

  const { data: accounts } = await supabase
    .from("social_accounts")
    .select("*")
    .in("platform", p.platforms);
  const accountList = (accounts ?? []) as SocialAccount[];

  await supabase
    .from("scheduled_posts")
    .update({ status: "publishing", updated_at: new Date().toISOString() })
    .eq("id", p.id);

  const results: Record<string, unknown> = {};
  let anyFailed = false;
  let anyOk = false;

  for (const platform of p.platforms) {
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
        accessToken: null,
        content: p.content,
        imageUrl: p.image_url,
      });
      results[platform] = r;
      if (r.ok) anyOk = true;
      else anyFailed = true;
    } catch (e: any) {
      results[platform] = { ok: false, error: e.message };
      anyFailed = true;
    }
  }

  const status = anyFailed && !anyOk ? "failed" : anyFailed ? "published" : "published";
  await supabase
    .from("scheduled_posts")
    .update({
      status,
      publish_results: results,
      error: anyFailed ? "one or more platforms failed; see publish_results" : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", p.id);

  return NextResponse.json({ ok: true, results });
}
