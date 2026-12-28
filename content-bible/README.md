# Content Bible (app + trackers)

The live app: https://claude.ai/artifact/Tno3bE5c26BvZx2nPM4LqW (private to Alaina; artifact slug `d8f2736a-194a-4c86-b8a0-4859e1f282e1`).

One app, two bibles, switched at the top. They share one engine and differ in person, stages, checklist, panel and tracker.

| | Shoppable (pink) | Personal brand (teal) |
|---|---|---|
| For | Trybe, TikTok Shop, Meta | Alaina's own page |
| Win | A click today | She comes back |
| Stages | Top, middle, bottom | Awareness, trust, consideration, investment |
| The sequence | Specific person + their pain + their dream outcome | Which woman + her feeling + what she wants instead |
| Checklist | 20 points | 17 points |
| Tracker collection | `scripts` | `posts` |

## Files

- `index.html`: markup and styles.
- `bible.js`: every rule, list, checklist, reviewer and CTA trigger. Edit this to change the method.
- `app.js`: behaviour.
- `library.js`: the library chapters (products, pain point bank, angle library, Build a video, brief generator, trending, offers, getting paid, school, filming tools, search).
- `library.json`: the library's words: 5 HiStrips products, 71 people with 355 pain points, 280 angles, trends, offers, pay terms. **Not in this repo on purpose** (it's HiStrips' own material and this repo is public; see `.gitignore`). It lives in the artifact: read it back with `read_file` on `library.json`.
- `hooks.json`: the researched hooks, `{shop, brand}`, each `{lead, patterns, hooks}`. `p` on a hook is its pattern id. `prod: 1` means a product video (shop) or a regular creator post (brand); 0 means an app promo.

Publish with `publish_files` in patch mode, naming only the files that changed, so `library.json` stays. This repo is public: nothing personal goes in these files.

## The script writer

Won't start until all three parts of the sequence are filled in (the person needs three qualifiers or a full line, the pain needs to be a moment, the dream outcome needs to be said). Writes a draft, runs exact checks in code (length, long dashes, banned phrases, numbers that aren't in the brief, product named in a top-of-funnel hook), then the checklist and 10 reviewers in a separate call, which must also quote the three parts back from the script itself, then rewrites. Up to 3 rounds, keeps the strongest. Claude is grading Claude, so a pass means ready to test, not proven to sell.

## Database

- `scripts`: `id, date, brand, platform, person, pain, dream, hook, pattern, hookline, funnel, angle, concept, check (0-20), panel (lowest score), showdown, status, notes, script`. Results: `live, hookRate, holdRate, sellPct, ctaPct, avgWatch, clicks, ctr, spend, orders, sales, earned`.
- `posts`: `id, date, brand (title), platform, person (her feeling), dream (what she wants), funnel (stage), pillar, pattern, format, hookline, check (0-17), panel, showdown, status, notes, script`. Results: `live, views, hookRate, avgWatch, likes, comments, saves, shares, follows, dms`.
- `briefs`: `id, product, noun, platform, secs, allow (top|any), offer, guar, feats, objs (buyer questions with answers), claims, dead, true`.
- `people`: `id, brief, product, who, pains[], dream, without, wish, angle, real (me|know|idea)`. `who`, `pains` and `dream` are required: a person without all three is flagged.
- `vault`: `shoprules` (her own script rules, real-life limits and phrases; added to every shoppable prompt), `sarah`, `pillars`, `voice`, `guard`, stories (`kind: "story"`), takes (`kind: "take"`).

Statuses: Idea, Scripted, Panel passed, Ready to film, Filmed, Submitted, Approved, Winner, Rejected (posts use Posted instead of the last few). Rows with status Idea show in the Angle planner.

The rules live in `.claude/skills/ugc-script-bible/SKILL.md`, `.claude/skills/personal-brand-bible/SKILL.md` and `METHOD.md`.
