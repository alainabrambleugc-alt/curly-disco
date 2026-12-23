# Content Bible (app + trackers)

The live app: https://claude.ai/artifact/Tno3bE5c26BvZx2nPM4LqW (private to Alaina; artifact slug `d8f2736a-194a-4c86-b8a0-4859e1f282e1`).

One app, two bibles, switched at the top. They share one engine and differ in person, stages, checklist, panel and tracker.

| | Shoppable (pink) | Personal brand (teal) |
|---|---|---|
| For | Trybe, TikTok Shop, Meta | Alaina's own page |
| Win | A click today | She comes back |
| Stages | Top, middle, bottom | Awareness, trust, consideration, investment |
| Checklist | 18 points | 16 points |
| Tracker collection | `scripts` | `posts` |

## Files

- `index.html`: markup and styles.
- `bible.js`: every rule, list, checklist, reviewer and CTA trigger. Edit this to change the method.
- `app.js`: behaviour.
- `hooks.json`: the researched hooks, `{shop, brand}`, each `{lead, patterns, hooks}`. `p` on a hook is its pattern id. `prod: 1` means a product video (shop) or a regular creator post (brand); 0 means an app promo.

Publish all four with `publish_files`. This repo is public: nothing personal goes in these files.

## The script writer

Writes a draft, runs exact checks in code (length, long dashes, banned phrases, numbers that aren't in the brief, product named in a top-of-funnel hook), then the checklist and 10 reviewers in a separate call, then rewrites. Up to 3 rounds, keeps the strongest. Claude is grading Claude, so a pass means ready to test, not proven to sell.

## Database

- `scripts`: `id, date, brand, platform, person, pain, hook, pattern, hookline, funnel, angle, concept, check (0-18), panel (lowest score), showdown, status, notes, script`. Results: `live, hookRate, holdRate, sellPct, ctaPct, avgWatch, clicks, ctr, spend, orders, sales, earned`.
- `posts`: `id, date, brand (title), platform, person (her thought), funnel (stage), pillar, pattern, format, hookline, check (0-16), panel, showdown, status, notes, script`. Results: `live, views, hookRate, avgWatch, likes, comments, saves, shares, follows, dms`.
- `briefs`: `id, product, noun, platform, secs, allow (top|any), offer, guar, feats, claims, dead, true`.
- `people`: `id, brief, product, who, pains[], wish, dream, without, angle, real (me|know|idea)`.
- `vault`: `sarah`, `pillars`, `voice`, `guard`, stories (`kind: "story"`), takes (`kind: "take"`).

Statuses: Idea, Scripted, Panel passed, Ready to film, Filmed, Submitted, Approved, Winner, Rejected (posts use Posted instead of the last few). Rows with status Idea show in the Angle planner.

The rules live in `.claude/skills/ugc-script-bible/SKILL.md`, `.claude/skills/personal-brand-bible/SKILL.md` and `METHOD.md`.
