import { createClient } from "@/lib/supabase/server";
import { AccountsManager } from "./AccountsManager";
import type { SocialAccount } from "@/lib/types";

export default async function AccountsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("social_accounts")
    .select("*")
    .order("connected_at", { ascending: false });
  return <AccountsManager initial={(data ?? []) as SocialAccount[]} />;
}
