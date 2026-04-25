import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SocialPlatform } from "@/lib/types";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    platform: SocialPlatform;
    account_name: string;
    account_handle?: string;
    access_token?: string;
    refresh_token?: string;
  };

  if (!body.platform || !body.account_name) {
    return NextResponse.json({ error: "platform and account_name are required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("social_accounts")
    .insert({
      user_id: user.id,
      platform: body.platform,
      account_name: body.account_name,
      account_handle: body.account_handle ?? null,
      access_token: body.access_token ?? null,
      refresh_token: body.refresh_token ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ account: data });
}
