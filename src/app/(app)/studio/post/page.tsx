import { PostStudio } from "./PostStudio";
import { createClient } from "@/lib/supabase/server";
import type { SocialAccount } from "@/lib/types";

export default async function PostStudioPage() {
  const supabase = createClient();
  const { data } = await supabase.from("social_accounts").select("*");
  const accounts = (data ?? []) as SocialAccount[];
  return <PostStudio connectedPlatforms={Array.from(new Set(accounts.map((a) => a.platform)))} />;
}
