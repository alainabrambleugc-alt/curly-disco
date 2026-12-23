---
name: personal-brand-bible
description: MANDATORY for every personal-brand video, yap outline, voiceover, carousel, post, caption or hook for Alaina's own page (not brand ads). Runs the Personal Brand side of the Content Bible (one woman + her feeling + what she wants instead, one stage, a true receipt, 17-point checklist, 10-reviewer panel, ChatGPT showdown, tracker row) before anything is shown to her.
---

# Personal brand bible: the pipeline

Same theory as the shoppable bible (`ugc-script-bible`): a specific person, her pain and her dream outcome, below the surface, no first drafts. Different skill: the win is that she comes back, not that she clicks today.

**This repo is public.** Never write Alaina's life story, her audience profile or her private guardrails into a file here. They live in the app's private database (artifact `d8f2736a-194a-4c86-b8a0-4859e1f282e1`, collection `vault`): read them with `db_list` before writing. If the `personal-brand-content` skill is available, load it too. It is the source of truth for her voice, pillars and stories.

- `vault/sarah`: the one woman (thoughts in her words, what she can't see yet, wants, who it's not for)
- `vault/pillars`, `vault/voice`: pillars, voice rules, the belief every piece points to
- `vault/guard`: what stays private. Obey it exactly.
- `vault/st-*` stories (receipts), `vault/tk-*` takes

## The gates

1. **The spark.** Something that happened, a real opinion, or something she learned. Not a topic from a list.
2. **The sequence: her + her feeling + what she wants.** All three, or stop. (a) It is clear which woman this is for (`vault/sarah`, her life stage or exact situation). (b) Her feeling: the exact thought she's having, in her words. This is her pain. (c) What she wants instead: her dream outcome, said out loud in her words (`wants` in `vault/sarah`). Two points means two videos. In the finished piece, quote the words that carry each part.
3. **One stage.** Awareness (name her friction; follow or save), Trust (a take or behind the scenes; comment or share), Consideration (name the unspoken feeling, say who it isn't for; one small step), Investment (plain offer; one direct action). Say which one you chose. Never blend.
4. **The hook, from her side of the screen.** Built on a proven pattern from `content-bible/hooks.json` (`brand`), never brainstormed. When asked for a better hook, go and pull more top videos first.
5. **A true receipt** from the vault, or only what's in the spark. If a personal detail is missing, write `[ASK: ...]`. Never invent one.
6. **The shift.** What she believes at the start, what she can see at the end.
7. **Checklist**, all 17: `B_CHECK` in `content-bible/bible.js`.
8. **Panel**, all 10 at 9 or higher, and reviewer 1 must find all three parts of the sequence in the piece: `B_REVIEWERS` in `content-bible/bible.js`. Up to 3 rewrite rounds. If it still fails, say who's unhappy and why.
9. **ChatGPT showdown**, unless she skips it (`content-bible/SHOWDOWN.md`).
10. **Tracker row** with `db_write`, collection `posts` (fields in `content-bible/README.md`).

## Output

- Talking to camera: the hook word for word, then 3 to 5 beats, then the CTA. She talks naturally, so don't script every word.
- Voiceover: plain prose, 40 to 60 seconds (120 to 175 words at her measured pace of about 3 words a second).
- Carousel: slide 1 under 15 words, the rest under 20, last slide is the CTA.
- Always a caption. Never em dashes, hype, shame or advice from a pedestal.
