# GTM Studio

A web app that teaches go-to-market and helps you ship it. Built on Next.js 14 + Supabase.

It bundles three things:

1. **Learn** — courses, articles, and podcasts on positioning, content, paid, and lifecycle marketing.
2. **Studio** — AI generators for social posts, images, and full articles.
3. **Schedule** — connect LinkedIn, Instagram, Facebook, X, TikTok, YouTube and queue posts to publish automatically.

Multi-tenant: each user is isolated via Supabase Auth + Row Level Security.

---

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind**
- **Supabase** for Postgres, Auth, and RLS-based multi-tenancy
- **Anthropic Claude** (`claude-opus-4-7`) for content generation; falls back to a deterministic demo generator when no key is set
- Social provider stubs in `src/lib/social/providers.ts` — drop in real OAuth + publish calls per platform

---

## Quick start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.local.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
# SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY (optional), CRON_SECRET.

# 3. Run the migration + seed in Supabase
# In the Supabase dashboard SQL editor, paste:
#   supabase/migrations/0001_init.sql
# then:
#   supabase/seed.sql

# 4. Dev
npm run dev
# Open http://localhost:3000
```

Sign up at `/signup`, then explore Learn, Studio, Schedule, Accounts.

---

## How multi-tenancy works

Every user-owned table (`social_accounts`, `scheduled_posts`, `generated_content`, `lesson_progress`, `profiles`) carries `user_id`. RLS policies in `supabase/migrations/0001_init.sql` constrain every read and write to `auth.uid() = user_id`. There's no application-level filter to forget — Postgres enforces isolation.

Public learning content (`courses`, `lessons`, `articles`, `podcasts`) is read-only for any authenticated user; writes are blocked at the database.

A trigger on `auth.users` insert auto-creates a matching row in `public.profiles`, so signup just works.

---

## AI generation

`src/lib/ai/generate.ts` exposes:

- `generatePost(brief)` — short-form social post
- `generateArticle(brief)` — long-form Markdown article
- `generateImage(brief)` — image URL (placeholder by default)

If `ANTHROPIC_API_KEY` is set, real Claude is used. Otherwise the helpers return deterministic demo content so the UI is fully usable in dev. To swap providers, replace the `complete()` function — every caller flows through it.

To wire real image generation, replace the body of `generateImage()` with a call to your provider (DALL·E, Stability, Replicate, etc.) and store the result. The schema already has an `image_url` column on `generated_content`.

---

## Social posting

`src/lib/social/providers.ts` defines a single `publish()` entry point with one branch per platform. Each branch is currently a mock that returns a synthetic permalink. To go live for a platform, replace the corresponding `publishX` function with the real API call:

| Platform   | What to wire up |
|------------|-----------------|
| LinkedIn   | `POST /v2/ugcPosts` with the person URN from the OAuth token |
| Facebook   | `POST /{page-id}/feed` (or `/photos`) with a Page access token |
| Instagram  | Two-step container then publish on the Graph API; requires Business/Creator IG linked to a FB Page |
| X (Twitter)| `POST /2/tweets` with media uploaded via `/1.1/media/upload` |
| TikTok     | Direct Post API |
| YouTube    | Data API v3 video.insert |

OAuth callbacks should land in `src/app/api/social/<platform>/callback/route.ts` (add per platform), exchange the code, and write the resulting tokens to `social_accounts.access_token` / `refresh_token`.

---

## Scheduled publishing

`src/app/api/cron/publish/route.ts` finds every `scheduled_posts` row where `status = 'scheduled'` and `scheduled_at <= now`, and calls `publish()` for each connected platform. It uses the Supabase service role and is gated behind `CRON_SECRET`.

Two ways to run it:

- **Vercel Cron** — already configured in `vercel.json` to run every 5 minutes. Vercel sends `Authorization: Bearer ${CRON_SECRET}` automatically when the env var is set.
- **Supabase pg_cron** — schedule a function call to the same URL.

Manual trigger:
```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://your-app/api/cron/publish
```

---

## Project layout

```
src/
  app/
    page.tsx                           landing
    login/, signup/, auth/             Supabase auth
    (app)/                             authed shell (sidebar + header)
      dashboard/
      learn/{courses,articles,podcasts}/
      studio/{post,image,article}/
      schedule/
      accounts/
      settings/
    api/
      generate/{post,image,article}/   AI endpoints (RLS-scoped)
      schedule/                        queue CRUD + on-demand publish
      social/                          connect / disconnect
      profile/                         brand voice + workspace prefs
      cron/publish/                    runs the queue (service role)
  components/                          UI primitives (Sidebar, Header, …)
  lib/
    supabase/{client,server,middleware}.ts
    ai/generate.ts                     provider-agnostic generation
    social/providers.ts                per-platform publish stubs
    types.ts utils.ts
supabase/
  migrations/0001_init.sql             schema + RLS + triggers
  seed.sql                             courses, articles, podcasts
middleware.ts                          auth gate + session refresh
```

---

## Roadmap (left for you)

- Real OAuth flows per platform (LinkedIn ships first; it has the cleanest review path).
- Image provider wired to `generateImage()`.
- Calendar UI on `/schedule` (currently a list).
- Course progress tracking UI (the table is already there).
- Stripe billing tier.
