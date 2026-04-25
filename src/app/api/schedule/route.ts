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
    content: string;
    image_url?: string | null;
    platforms: SocialPlatform[];
    scheduled_at: string;
  };

  if (!body.content?.trim()) {
    return NextResponse.json({ error: "content is required" }, { status: 400 });
  }
  if (!body.platforms?.length) {
    return NextResponse.json({ error: "pick at least one platform" }, { status: 400 });
  }
  if (!body.scheduled_at) {
    return NextResponse.json({ error: "scheduled_at is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("scheduled_posts")
    .insert({
      user_id: user.id,
      content: body.content,
      image_url: body.image_url ?? null,
      platforms: body.platforms,
      scheduled_at: body.scheduled_at,
      status: "scheduled",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ post: data });
}
