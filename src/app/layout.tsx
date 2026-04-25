import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GTM Studio — Learn marketing. Ship posts. Grow.",
  description:
    "An all-in-one platform to learn go-to-market, generate AI content, and schedule posts across LinkedIn, Instagram, Facebook, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
