import { createClient } from "@/lib/supabase/server";
import { SettingsForm } from "./SettingsForm";
import type { Profile } from "@/lib/types";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return <SettingsForm profile={(profile as Profile) ?? null} email={user.email ?? ""} />;
}
