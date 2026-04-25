-- =============================================================================
-- GTM Studio — seed data for learning content.
-- Run after 0001_init.sql. Idempotent via slug-based ON CONFLICT.
-- =============================================================================

-- Courses ---------------------------------------------------------------------
insert into public.courses (slug, title, summary, level, duration_minutes) values
  ('positioning-101',
   'Positioning 101: how to be the obvious choice',
   'Pick a category, sharpen your angle, and write the page that makes the right buyer say "that''s me."',
   'beginner', 75),
  ('content-engine',
   'Build a content engine that compounds',
   'A repeatable workflow for shipping a post a day and an article a week without burning out.',
   'intermediate', 120),
  ('paid-fundamentals',
   'Paid acquisition fundamentals',
   'How to test creative on Meta + LinkedIn, read the data, and scale what works.',
   'intermediate', 90),
  ('lifecycle-essentials',
   'Lifecycle essentials: onboarding, retention, win-back',
   'Move users from sign-up to active to advocate with email, in-product, and SMS plays that actually ship.',
   'beginner', 60)
on conflict (slug) do nothing;

-- Lessons (positioning-101) ---------------------------------------------------
with c as (select id from public.courses where slug = 'positioning-101')
insert into public.lessons (course_id, position, title, body)
select c.id, 1, 'Find your category',
'Most products die in undifferentiated middle-ground categories. Start by listing three categories your buyer might place you in, then pick the one where you can credibly be the best at one thing they care about most.'
from c
union all
select c.id, 2, 'The angle test',
'Write one sentence that completes: "We are the only X that does Y for Z." If you can''t fill it without hedging, your angle is too soft. Sharpen until a competitor wouldn''t copy it word-for-word.'
from c
union all
select c.id, 3, 'Rewrite the homepage hero',
'Replace your hero headline with the angle statement. Subhead = the proof. CTA = the next step. Ship it for a week and watch reply quality, not just clicks.'
from c
on conflict (course_id, position) do nothing;

-- Lessons (content-engine) ----------------------------------------------------
with c as (select id from public.courses where slug = 'content-engine')
insert into public.lessons (course_id, position, title, body)
select c.id, 1, 'The 1-7-30 cadence',
'1 short post per day. 1 longer post per week. 1 deep article per month. Each tier feeds the next: posts surface threads, threads become articles, articles become talks.'
from c
union all
select c.id, 2, 'Steal from your inbox',
'Your best content already exists in your sales calls, support tickets, and Slack. Set a 15-minute end-of-day prompt: "what did I explain twice today?" That''s your next post.'
from c
union all
select c.id, 3, 'Repurposing without slop',
'Long-form → 5 atomic posts → 1 newsletter → 1 short video. The same idea, retold for each surface. Don''t paste the same words; rewrite for the medium.'
from c
on conflict (course_id, position) do nothing;

-- Lessons (paid-fundamentals) -------------------------------------------------
with c as (select id from public.courses where slug = 'paid-fundamentals')
insert into public.lessons (course_id, position, title, body)
select c.id, 1, 'Creative is the targeting',
'On modern ad networks, the algorithm finds the audience. You control the creative. Ship 5 angles per week — pain, identity, contrast, social proof, demo — and let the platform tell you which sticks.'
from c
union all
select c.id, 2, 'Reading the data without lying to yourself',
'Click-through rate is vanity. Track cost per qualified lead and time-to-first-value. If creative A wins on CPL but flops on conversion, kill it.'
from c
on conflict (course_id, position) do nothing;

-- Lessons (lifecycle-essentials) ---------------------------------------------
with c as (select id from public.courses where slug = 'lifecycle-essentials')
insert into public.lessons (course_id, position, title, body)
select c.id, 1, 'The first 10 minutes',
'Pick the single action that correlates with retention. The whole onboarding sequence — email, in-app, even SMS — exists to drag the user to that action as fast as possible.'
from c
union all
select c.id, 2, 'The check-in cadence',
'Weekly value emails > daily product emails. Tell users what changed and what to try next. Boring beats clever for retention.'
from c
on conflict (course_id, position) do nothing;

-- Articles --------------------------------------------------------------------
insert into public.articles (slug, title, excerpt, body, author, read_minutes, tags) values
  (
    'stop-writing-thought-leadership',
    'Stop writing "thought leadership." Write field notes.',
    'Most B2B content is generic because it''s aimed at no one. Field notes — the specific things you did this week — are read because they''re real.',
    E'## The thought-leadership trap\n\nThought leadership is a category invented by ghostwriters. It rewards the abstract and the safe. Field notes do the opposite: a specific thing, a specific outcome, a specific lesson.\n\n## The format\n\n1. The setup — where you were\n2. The decision — what you tried\n3. The result — what actually happened\n4. The takeaway — one line your reader can copy\n\n## A worked example\n\nLast quarter we cut our demo form from 7 fields to 1 (work email). Demo requests went up 38%, qualified rate held flat, and the AE team got the same number of useful calls. Lesson: friction was costing us bigger than we thought, and the fields we removed weren''t actually disqualifying anyone.\n\n## The rule\n\nIf you can''t cite a number or a person, you''re writing thought leadership. Rewrite until you can.',
    'Aria Lin', 4, ARRAY['content', 'b2b']
  ),
  (
    'the-1-1-3-launch',
    'The 1-1-3 launch: the only framework you need',
    'Big-bang launches don''t work for most teams. Try the 1-1-3 instead — one thing, one channel, three angles.',
    E'## Why most launches flop\n\nTeams confuse launching with announcing. An announcement is a press release. A launch is a sustained push that converts attention into action.\n\n## The structure\n\n- **One thing.** One feature, one promise. If you''re launching three things, you''re launching nothing.\n- **One channel.** Pick where your buyer actually pays attention. For B2B that''s usually LinkedIn or a niche newsletter, not Twitter.\n- **Three angles.** Same launch, told three ways: pain (the before), proof (a customer story), and demo (the after). Ship one a week.\n\n## What to measure\n\nReplies > likes. Demo requests > pageviews. Anyone can drive a spike. The 1-1-3 is built to drive a sustained lift over the four weeks after launch week.',
    'Marcus Reed', 5, ARRAY['launches', 'b2b']
  ),
  (
    'the-icp-interview-script',
    'The ICP interview script that fixed our messaging',
    'Six questions that turn a fuzzy ICP into copy your buyer recognizes as written for them.',
    E'## Why most ICPs are useless\n\n"Mid-market SaaS revenue leaders" tells you nothing. The fix is talking to ten of them and writing down what they actually say.\n\n## The script\n\n1. What were you doing right before you went looking for a tool like ours?\n2. What did you try first? Why didn''t it stick?\n3. What does success look like 30 days from now?\n4. Who else is involved in the decision? What do they care about?\n5. What would have to be true for you to expand?\n6. If we shut down tomorrow, what would you replace us with?\n\n## What to do with the answers\n\nLook for repeated phrases. The ones that show up three or more times across calls go straight on the homepage. The ones that show up in objections become your FAQ.',
    'Priya Shah', 6, ARRAY['research', 'positioning']
  ),
  (
    'creative-testing-on-meta',
    'A simple creative testing loop on Meta',
    'Five angles, four weeks, one winner. The cheapest possible way to learn what your buyer responds to.',
    E'## The setup\n\nOne campaign, one ad set, five ads. Each ad is a different angle on the same offer. Budget low — $50/day is plenty to start.\n\n## The angles\n\n1. **Pain** — name the problem in their words.\n2. **Identity** — "for X who Y."\n3. **Contrast** — old way vs. new way.\n4. **Proof** — a real customer outcome with a number.\n5. **Demo** — the product doing the thing.\n\n## The read\n\nAfter 7 days, kill the bottom two on cost-per-result. Replace with two new angles. Repeat for three more weeks. By week four you''ll have a clear winner and three runners-up — that''s your creative library for the next quarter.',
    'Jordan Reyes', 5, ARRAY['paid', 'creative']
  )
on conflict (slug) do nothing;

-- Podcasts --------------------------------------------------------------------
insert into public.podcasts (slug, title, description, host, duration_minutes, episode_number) values
  ('e1-positioning-bake-off',
   'Ep 1 — Positioning bake-off: 3 founders, 3 pitches',
   'Three early-stage founders pitch in 90 seconds. We rewrite each one live and explain why the new version converts.',
   'GTM Studio', 32, 1),
  ('e2-the-content-engine',
   'Ep 2 — Anatomy of a content engine that compounds',
   'How a 4-person marketing team ships a post a day, a newsletter a week, and a podcast a month — without burning out.',
   'GTM Studio', 41, 2),
  ('e3-paid-from-zero',
   'Ep 3 — Paid from zero: $0 to $50k/mo on Meta',
   'A breakdown of the creative angles, audiences, and landing pages that took a DTC brand from scratch to profitable scale.',
   'GTM Studio', 38, 3),
  ('e4-lifecycle-loops',
   'Ep 4 — Lifecycle loops: turn day-1 users into day-30 advocates',
   'The onboarding emails, in-app nudges, and win-back plays that move the retention curve.',
   'GTM Studio', 45, 4)
on conflict (slug) do nothing;
