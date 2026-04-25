import { createClient } from "@/lib/supabase/server";
import { ScheduleList } from "./ScheduleList";
import type { ScheduledPost } from "@/lib/types";

export default async function SchedulePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("scheduled_posts")
    .select("*")
    .order("scheduled_at", { ascending: true });
  return <ScheduleList initial={(data ?? []) as ScheduledPost[]} />;
}
