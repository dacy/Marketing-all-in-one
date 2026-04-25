import { PLATFORM_META, type SocialPlatform } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PlatformBadge({
  platform,
  size = "sm",
}: {
  platform: SocialPlatform;
  size?: "sm" | "md";
}) {
  const meta = PLATFORM_META[platform];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-white",
        meta.color,
        size === "md" ? "text-xs" : "text-[10px]",
      )}
    >
      {meta.label}
    </span>
  );
}
