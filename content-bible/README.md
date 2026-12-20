# Content Bible (app + tracker)

The live app: https://claude.ai/artifact/Tno3bE5c26BvZx2nPM4LqW (private to Alaina; artifact slug `d8f2736a-194a-4c86-b8a0-4859e1f282e1`).

`index.html` here is the source of that app. Tabs: Start here · One person, one pain · Script writer · The formula · Hooks · Formats · Get the click · Checklist · Ad panel · Vs ChatGPT · Avoid these · Tracker.

- **Script writer**: fill the brief once, get a timed script (FILM + ON SCREEN), the same person in all 7 hook formats, and a Claude-written version.
- **Checklist**: the 18-point pre-upload checklist.
- **Ad panel**: 10 expert reviewer roles score the script; every one must give 9+.
- **Vs ChatGPT**: copy the challenger prompt into ChatGPT, paste its script back, judged blind.
- **Tracker**: every script with its person, pain, hook format, ANGLE | CONCEPT, checklist, panel score, showdown result and status. Saved in the artifact's database, collection `scripts`, so Claude can read and add rows with the claude-artifacts db tools.

Row fields: `id, date, brand, platform, person, pain, hook, hookline, funnel, angle, concept, check (0-18), panel (lowest score), showdown, status, notes`.
Statuses: Idea, Scripted, Panel passed, Ready to film, Filmed, Submitted, Approved, Winner, Rejected.
Results fields (copied from Trybe / Meta): `live, hookRate, holdRate, sellPct, ctaPct, avgWatch, clicks, ctr, spend, orders, sales, earned`.

The rules themselves live in `.claude/skills/ugc-script-bible/SKILL.md` and `METHOD.md`.
