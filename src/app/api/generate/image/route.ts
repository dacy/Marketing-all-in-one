import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateImage } from "@/lib/ai/generate";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    prompt: string;
    aspect?: "square" | "landscape" | "portrait";
  };
  if (!body.prompt) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  try {
    const result = await generateImage({ prompt: body.prompt, aspect: body.aspect });
    await supabase.from("generated_content").insert({
      user_id: user.id,
      kind: "image",
      prompt: body.prompt,
      image_url: result.url,
      metadata: { aspect: body.aspect ?? "square" },
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "image generation failed" }, { status: 500 });
  }
}
