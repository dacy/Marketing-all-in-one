export type SocialPlatform =
  | "linkedin"
  | "instagram"
  | "facebook"
  | "twitter"
  | "tiktok"
  | "youtube";

export type PostStatus =
  | "draft"
  | "scheduled"
  | "publishing"
  | "published"
  | "failed";

export type ContentKind = "post" | "image" | "article";

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  brand_voice: string | null;
  industry: string | null;
}

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  account_name: string;
  account_handle: string | null;
  connected_at: string;
}

export interface ScheduledPost {
  id: string;
  user_id: string;
  content: string;
  image_url: string | null;
  platforms: SocialPlatform[];
  scheduled_at: string;
  status: PostStatus;
  publish_results: Record<string, unknown>;
  error: string | null;
  created_at: string;
}

export interface GeneratedContent {
  id: string;
  user_id: string;
  kind: ContentKind;
  prompt: string;
  body: string | null;
  image_url: string | null;
  created_at: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  summary: string;
  level: string;
  cover_url: string | null;
  duration_minutes: number;
}

export interface Lesson {
  id: string;
  course_id: string;
  position: number;
  title: string;
  body: string;
  video_url: string | null;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  author: string;
  cover_url: string | null;
  read_minutes: number;
  tags: string[];
  published_at: string;
}

export interface Podcast {
  id: string;
  slug: string;
  title: string;
  description: string;
  host: string;
  cover_url: string | null;
  duration_minutes: number;
  audio_url: string | null;
  episode_number: number;
  published_at: string;
}

export const PLATFORM_META: Record<SocialPlatform, { label: string; color: string; max: number }> = {
  linkedin: { label: "LinkedIn", color: "bg-sky-600", max: 3000 },
  instagram: { label: "Instagram", color: "bg-pink-600", max: 2200 },
  facebook: { label: "Facebook", color: "bg-blue-600", max: 5000 },
  twitter: { label: "X / Twitter", color: "bg-neutral-900", max: 280 },
  tiktok: { label: "TikTok", color: "bg-rose-600", max: 2200 },
  youtube: { label: "YouTube", color: "bg-red-600", max: 5000 },
};
