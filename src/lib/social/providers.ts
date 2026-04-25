import type { SocialPlatform } from "@/lib/types";

// -----------------------------------------------------------------------------
// Social provider stubs.
// -----------------------------------------------------------------------------
// Real OAuth + posting against LinkedIn / Meta / X requires registered apps,
// reviewed scopes, and per-platform request shapes. We expose a single
// `publish()` entry point with the data shape each provider would need so
// you can wire each platform in incrementally without touching callers.
//
// For now these "publish" by returning a synthetic permalink and recording
// success. Replace each branch with real API calls when ready.
// -----------------------------------------------------------------------------

export interface PublishInput {
  platform: SocialPlatform;
  accountId: string;
  accountHandle: string | null;
  accessToken: string | null;
  content: string;
  imageUrl: string | null;
}

export interface PublishResult {
  ok: boolean;
  permalink?: string;
  error?: string;
  providerId?: string;
}

export async function publish(input: PublishInput): Promise<PublishResult> {
  switch (input.platform) {
    case "linkedin":
      return publishLinkedIn(input);
    case "facebook":
      return publishFacebook(input);
    case "instagram":
      return publishInstagram(input);
    case "twitter":
      return publishTwitter(input);
    case "tiktok":
    case "youtube":
      return mockPublish(input);
  }
}

async function publishLinkedIn(input: PublishInput): Promise<PublishResult> {
  // Real call would POST to https://api.linkedin.com/v2/ugcPosts with the
  // person URN derived from the access token + a UGC payload referencing
  // the imageUrl asset (uploaded via /v2/assets?action=registerUpload).
  if (!input.accessToken) return mockPublish(input);
  return mockPublish(input);
}

async function publishFacebook(input: PublishInput): Promise<PublishResult> {
  // Real call: POST /{page-id}/feed (text) or /{page-id}/photos (with image)
  // using a Page access token derived from the connected Meta user token.
  if (!input.accessToken) return mockPublish(input);
  return mockPublish(input);
}

async function publishInstagram(input: PublishInput): Promise<PublishResult> {
  // Real call: two-step container -> publish flow on the Graph API.
  // Requires a Business/Creator IG account linked to a Facebook Page.
  if (!input.accessToken) return mockPublish(input);
  return mockPublish(input);
}

async function publishTwitter(input: PublishInput): Promise<PublishResult> {
  // Real call: POST /2/tweets with media uploaded via /1.1/media/upload.
  if (!input.accessToken) return mockPublish(input);
  return mockPublish(input);
}

function mockPublish(input: PublishInput): PublishResult {
  const id = Math.random().toString(36).slice(2, 10);
  const handle = input.accountHandle ?? "you";
  const permalink = `https://example.com/${input.platform}/${handle}/posts/${id}`;
  return { ok: true, permalink, providerId: id };
}
