import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = await request.json();
  const updates: Record<string, unknown> = {};
  if (typeof body.full_name === "string") updates.full_name = body.full_name;
  if (typeof body.industry === "string") updates.industry = body.industry;
  if (typeof body.brand_voice === "string") updates.brand_voice = body.brand_voice;
  if (typeof body.avatar_url === "string") updates.avatar_url = body.avatar_url;

  const { error } = await supabase.from("profiles").upsert({ id: user.id, ...updates });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
