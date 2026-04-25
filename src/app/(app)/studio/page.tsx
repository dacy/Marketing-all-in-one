import Link from "next/link";
import { FileText, Image as ImageIcon, MessageSquare } from "lucide-react";

const TOOLS = [
  {
    href: "/studio/post",
    icon: <MessageSquare className="h-5 w-5" />,
    title: "Generate post",
    body: "Hook, story, CTA. Tuned to each platform.",
  },
  {
    href: "/studio/image",
    icon: <ImageIcon className="h-5 w-5" />,
    title: "Generate image",
    body: "Visuals to pair with your post.",
  },
  {
    href: "/studio/article",
    icon: <FileText className="h-5 w-5" />,
    title: "Generate article",
    body: "A full long-form draft, ready to edit.",
  },
];

export default function StudioHome() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Studio</h1>
        <p className="text-sm text-ink-600">
          AI-assisted drafts. Iterate until it sounds like you.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {TOOLS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="rounded-xl border border-ink-200 bg-white p-5 transition hover:border-brand-300"
          >
            <div className="grid h-10 w-10 place-items-center rounded-md bg-brand-100 text-brand-700">
              {t.icon}
            </div>
            <h3 className="mt-3 text-base font-semibold">{t.title}</h3>
            <p className="mt-1 text-sm text-ink-600">{t.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
