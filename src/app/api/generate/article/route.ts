import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateArticle } from "@/lib/ai/generate";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await request.json()) as {
    topic: string;
    audience?: string;
    keywords?: string[];
    wordCount?: number;
  };
  if (!body.topic) {
    return NextResponse.json({ error: "topic is required" }, { status: 400 });
  }

  try {
    const text = await generateArticle({
      topic: body.topic,
      audience: body.audience,
      keywords: body.keywords,
      wordCount: body.wordCount,
    });
    await supabase.from("generated_content").insert({
      user_id: user.id,
      kind: "article",
      prompt: body.topic,
      body: text,
      metadata: { audience: body.audience, keywords: body.keywords, wordCount: body.wordCount },
    });
    return NextResponse.json({ body: text });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "article generation failed" }, { status: 500 });
  }
}
