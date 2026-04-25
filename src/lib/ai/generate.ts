import Anthropic from "@anthropic-ai/sdk";
import type { SocialPlatform } from "@/lib/types";

// Provider-agnostic generation. If ANTHROPIC_API_KEY is set we call Claude;
// otherwise we return deterministic demo content so the UI stays usable in
// local dev without keys. The image generator always returns a curated
// placeholder URL — wire in your provider of choice (DALL·E, Stability,
// Replicate, etc.) inside generateImage().

const MODEL = "claude-opus-4-7";

function anthropic() {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

async function complete(system: string, user: string, maxTokens = 1024): Promise<string> {
  const client = anthropic();
  if (!client) return demoFallback(user);
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  const block = res.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text.trim() : demoFallback(user);
}

function demoFallback(prompt: string): string {
  return [
    `Here's a draft for: "${prompt.slice(0, 80)}"`,
    "",
    "Hook → Insight → Story → CTA. The post opens with a contrarian observation,",
    "shares one specific tactic readers can copy, and closes with an invitation",
    "to reply. Set ANTHROPIC_API_KEY in .env.local to swap this demo output for",
    "real Claude generations.",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Posts
// ---------------------------------------------------------------------------

export interface PostBrief {
  topic: string;
  platforms: SocialPlatform[];
  tone?: string;
  audience?: string;
  brandVoice?: string;
  cta?: string;
}

export async function generatePost(brief: PostBrief): Promise<string> {
  const platformList = brief.platforms.length ? brief.platforms.join(", ") : "general social";
  const system = [
    "You are a senior B2B and B2C marketing copywriter.",
    "You write social posts that hook in the first line, share a single concrete idea,",
    "and end with a clear call to action.",
    "Return only the post body — no preamble, no markdown headings.",
  ].join(" ");
  const user = [
    `Topic: ${brief.topic}`,
    `Target platforms: ${platformList}`,
    brief.audience && `Audience: ${brief.audience}`,
    brief.tone && `Tone: ${brief.tone}`,
    brief.brandVoice && `Brand voice: ${brief.brandVoice}`,
    brief.cta && `Call to action: ${brief.cta}`,
    "",
    "Constraints:",
    "- Open with a strong hook (no 'In today's world…').",
    "- One concrete tactic or insight.",
    "- 3–6 short paragraphs, line breaks between them.",
    "- End with a question or CTA.",
    "- No hashtags unless natural.",
  ]
    .filter(Boolean)
    .join("\n");
  return complete(system, user, 800);
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

export interface ArticleBrief {
  topic: string;
  audience?: string;
  keywords?: string[];
  wordCount?: number;
}

export async function generateArticle(brief: ArticleBrief): Promise<string> {
  const words = brief.wordCount ?? 800;
  const system = [
    "You are a marketing journalist who writes high-signal articles for founders and operators.",
    "Use plain language, concrete examples, and avoid filler.",
    "Output Markdown with an H1 title and H2 section headings.",
  ].join(" ");
  const user = [
    `Write a ~${words}-word article on: ${brief.topic}`,
    brief.audience && `Audience: ${brief.audience}`,
    brief.keywords?.length && `Weave in (naturally): ${brief.keywords.join(", ")}`,
    "",
    "Structure:",
    "1. H1 title that promises a specific payoff",
    "2. 2–3 sentence intro with a contrarian hook",
    "3. 3–5 H2 sections, each with one tactic or framework",
    "4. Conclusion with a concrete next step",
  ]
    .filter(Boolean)
    .join("\n");
  return complete(system, user, Math.max(1200, words * 2));
}

// ---------------------------------------------------------------------------
// Images — placeholder until you wire in a real image provider
// ---------------------------------------------------------------------------

export interface ImageBrief {
  prompt: string;
  aspect?: "square" | "landscape" | "portrait";
}

export async function generateImage(brief: ImageBrief): Promise<{ url: string; alt: string }> {
  const seed = encodeURIComponent(brief.prompt.slice(0, 40) || "post");
  const dims =
    brief.aspect === "landscape"
      ? "1200/630"
      : brief.aspect === "portrait"
      ? "768/1024"
      : "1024/1024";
  return {
    url: `https://picsum.photos/seed/${seed}/${dims.replace("/", "/")}`,
    alt: brief.prompt,
  };
}
