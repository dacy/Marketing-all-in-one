import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generatePost } from "@/lib/ai/generate";
import type { SocialPlatform } from "@/lib/types";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    topic: string;
    platforms: SocialPlatform[];
    tone?: string;
    audience?: string;
    cta?: string;
  };

  if (!body.topic) {
    return NextResponse.json({ error: "topic is required" }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("brand_voice")
    .eq("id", user.id)
    .maybeSingle();

  try {
    const text = await generatePost({
      topic: body.topic,
      platforms: body.platforms ?? [],
      tone: body.tone,
      audience: body.audience,
      cta: body.cta,
      brandVoice: profile?.brand_voice ?? undefined,
    });

    await supabase.from("generated_content").insert({
      user_id: user.id,
      kind: "post",
      prompt: body.topic,
      body: text,
      metadata: { platforms: body.platforms, tone: body.tone, audience: body.audience, cta: body.cta },
    });

    return NextResponse.json({ body: text });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "generation failed" }, { status: 500 });
  }
}
