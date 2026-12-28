---
name: ugc-script-bible
description: MANDATORY for every UGC, shoppable, TikTok Shop, Trybe, Meta ad or short-form sales script Alaina asks for. Runs the Content Bible pipeline (the three-part sequence: a specific person + their pain + their dream outcome, then 7 hook formats, timed script, pre-upload checklist, 10-reviewer ad panel, ChatGPT showdown) before any script is shown to her. Use whenever she says script, hook, UGC, ad, video idea, concept, brief, or names a product to film.
---

# Alaina's Content Bible: the script pipeline

This is the law for every script. No script, hook list or concept goes to Alaina until it has passed every gate below. If a gate fails, fix the script and run the gate again. Never send a "first draft" that skipped a gate.

The method comes from Colin Reich (UGC Club, $340K+ on Trybe, videos in the Trybe Top 100) as taught in the HiStrips Content Bible, plus the HiStrips team's rules on how Meta spends money. Full reference: `content-bible/METHOD.md`. The live app with the tracker: see `content-bible/README.md`.

The whole idea in one line: **talk to one specific person about what they secretly want.** Focus on the customer, not the product.

## Who is on camera

Alaina Bramble: a mom over 40, living off-grid in Hawai'i (homesteader). Niches: lifestyle, travel, tech. Background in journalism, public speaking, marketing psychology and corporate sales. Gen X women buy from ads that don't feel like ads, made by someone who looks like them.

Only use these facts. Never invent anything about her (kids' ages, pets, car, skin type, health, past results, equipment). If a script needs a personal fact you don't have, ask her in one line, or write the line as a labelled blank.

## Gate 0: the brief (get it before writing)

Check the app first with `db_list` (artifact in Gate 8's tracker step): `briefs` holds saved product briefs, `people` holds the people bank. Save new ones there. Then read two more things:

- `vault/shoprules` with `db_get`: her own script rules, what is really true where she films, and her phrases. A line that breaks one is cut. Follow her `alaina-script-rules` and `winner-iteration-preflight` skills too when they're available. If they conflict with this file, hers win.
- For a HiStrips product, `library.json` in the artifact (`read_file`): exact specs, safe wording, buyer questions, 71 specific people with 355 filmable pains, 280 angles with concepts. Start from a person there who fits her real life instead of inventing one. Its offer lines are only usable if the brand's site shows the offer on the day.

Trybe currently gives her top-of-funnel briefs, so the default CTA is soft: ask them to look, check or test something, using one trigger from `TRIGGERS` in `content-bible/bible.js`.

You need all of these. Pull them from the brief, the product page or the brand's notes; ask Alaina only for what you can't find.

1. Brand, product, platform (TikTok Shop, Trybe, Meta, IG Reels), length.
2. Real features and facts, with the brand's exact compliant wording. Never invent a spec, a stat or a review.
3. The live offer and the guarantee (discount, free gift, money-back days). Real urgency only.
4. Claims rules (supplements, skincare, devices: "supports / helps", never "cures / treats / fixes").
5. What is already running for this brand (winners to NOT copy, dead hooks).
6. The questions buyers silently ask, with the true answer ("Does it need an app? No."). These are the objection killers for the body.

## Gate 1: the sequence (person + pain + dream outcome)

Every script needs all three parts. If one is missing, stop: the whole thing falls apart. Write all three at the top of the script, then check them again in the finished script.

1. **A specific person.** One person, never a group. Not "moms", not "everyone who sleeps". Stack qualifiers until only the right viewer thinks "that's me": gender, age, job or role, lifestyle, their exact situation. At least three. The more specific the better.
   - Too broad: "If you're a parent." One person: "If you're a new parent who finally got the baby down at 3am."
2. **Their pain.** One pain, as a moment you could film, never a mood. "You're lying there dreading your own alarm, because one beep means another hour of rocking" is a shot. "Bad mornings" is not. List 3 to 5 filmable moments of the same pain; the first is the one the video is about. One pain per video (the pain point stack is the only exception).
3. **Their dream outcome.** What they are trying to get to, said out loud: "get up for work without waking the baby you spent two hours settling". Write it as "trying to [dream outcome] without [the thing in the way]".

What each missing part costs: no specific person and nobody stops; no pain and there is nothing to recognise; no dream outcome and there is no reason to click.

Then go below the surface. Answer these before writing a word:

1. **Who is this for?** (Part 1.)
2. **What problem does the product solve?** (Still surface level.)
3. **Why does that problem bother them?** (Better, still not enough.)
4. **What do they secretly wish would happen?** The thing they would never say out loud, but think on their pillow at night. This is the dream outcome one layer down, and it goes in the script too.

In the script: the hook names the person and carries the pain or the dream outcome. By about second 10 all three have been said or shown. The close echoes the dream outcome.

Also tag: **awareness level** (unaware, problem aware, solution aware, product aware, most aware), **funnel start** (top, middle, bottom; default top), **ANGLE** (the audience / problem / story world) and **CONCEPT** (the specific way it is filmed).

Believability check: is this person Alaina's real life, or someone she genuinely knows? If not, pick another person. The camera can tell.

## Gate 2: level 100, never level 1

- Level 1 ("no one cares"): "This is a silent alarm that vibrates on your wrist. You guys have to try it."
- Level 100: "If you finally got the baby down at 3am and you're lying there dreading your own alarm, because one beep means another hour of rocking, put this on your wrist tonight."

Every line of the script must read like level 100. If a line could be said about any product to anyone, cut it or make it specific.

## Gate 3: never say a feature on its own

Every feature is written as **FEATURE + so + DREAM OUTCOME or PAIN GONE**.
- "It wakes you with a vibration on your wrist, so your partner sleeps straight through your 5am alarm."
- "There's zero melatonin, so you wake up clear and not groggy."
No naked specs ("90 LEDs", "500mg sodium") anywhere in the script.

## Gate 4: the hook (pick one of the 7 formats)

The best hook on Trybe: **"If you are [specific person] + [specific pain point or dream outcome]."** Not gimmicky; it works forever. Meta listens: saying "new parent" out loud tells Meta to find new parents. A specific call-out is free targeting.

1. **The avatar call-out**: If you're [specific person] trying to [dream outcome] without [pain point]...
2. **The pain point stack**: If you're [specific person] and [pain], [pain] and [pain]... (three very specific pains, product not named yet)
3. **Stay the hell away**: Stay the hell away from [product]. Not because [feature + outcome] x3, but because [twist / joke].
4. **I'm returning this**: I'm returning [product]. Not because [feature + outcome] x3, but because [the offer]. Build desire first, reveal the offer second.
5. **The anti hook**: If you love [the pain], keep scrolling. Go at identity: their mornings, body, lifestyle, relationships.
6. **Someone who loves them**: If your [husband / wife / mom / teen] is [the pain]... Talk to the person who lives with the buyer. Great for gifting.
7. **The secret wish**: If you want [what they secretly want]...

Hook principles: front-load the strongest thing; strong visual OR strong words; whatever the hook promises, seconds 3 to 15 must pay off; don't open with the product or the offer for top of funnel; speak like a person, not an advert; specific beats vague; if a hook is already all over the account (or the brand's ads), don't use it.

Always write the on-screen text and the first visual for the hook too. The hook is what they SEE, not only what you say.

Rotate the person, not the hook. One product, six people, six different videos.

## Gate 4b: hooks come from research, not imagination

When Alaina asks for a better hook, don't brainstorm. Pull the 100 to 200 most-viewed videos and ads in that niche (DarkUGC top_hooks and search, Meta Ad Library through Adspo or Motion, Blueprint outliers, Sandcastles watchlist, Apify TikTok scraping when it connects). Group their openings into shared patterns (the template under the words), with view counts and links. Then rewrite the strongest 2 to 3 patterns for this one person, in Alaina's words, with delivery marks. Say which videos each pattern came from.

What's already been pulled is in `content-bible/hooks.json` (`shop`): 122 real openings with views and links, sorted into 11 patterns. Start there, then pull fresh ones for the niche. 66 of them promote apps, so they show structure, not proof of sales. Views aren't sales.

Her own proven pattern (Chef Preserve, her first sale from a video ad on Trybe: 27.2% hook rate, 3.5% click rate): **"If you think [mistaken belief about the problem], I thought so too."** Rotate the person; keep the pattern.

## Gate 5: the script structure (timed)

| Time | Section | Job |
|---|---|---|
| 0 to 3/5s | THE HOOK | One of the 7 formats. Already mid-sentence, close up, no "hey guys". On-screen text names the person. |
| 3/5 to ~12s | BELOW THE SURFACE | The secret wish and one real pain moment, filmed, not described. Product not shown yet on top-of-funnel videos (hold it 10 to 15s where possible). |
| ~12 to 25s | THE BODY: RAISE THE VALUE | 2 to 3 of: feature + dream outcome; feature + pain gone; price anchoring ("costs about what two clinic sessions do, then it's yours"); proof (reviews on screen, her own results, it working in her real life); one honest, authentic line ("it won't turn you into a morning person..."). Weave in 2 to 3 objection killers. |
| ~25 to 33s | GET THE CLICK | Anchoring/comparison ("A clinic charges per session. This charges you once."), curiosity ("Be careful reading the reviews from couples."), scarcity + proof (real only), guarantee + offer. |
| Last 5s | THE CLOSE | Real urgency + risk reversal (guarantee) + benefit echo. Never a vague "link below". Match the CTA's energy to the video. |

For each section write: the line(s) to say, **FILM:** the exact shot, **ON SCREEN:** the text overlay, and **delivery marks**.

### Gate 5b: delivery marks (Alaina's voice)

Measured on her Chef Preserve video (first sale from a video ad on Trybe): the hook starts high and drops about 10 semitones into a quiet admission; the longest pause (0.7s) sits right before the relief payoff; features are said about 4 semitones lower and calmer; the tagline is low and slow. Mark every script with:
- **[UP]** disbelief or challenge ("If you think a regular bag...")
- **[DOWN]** confiding drop ("...I thought so too.")
- **[PAUSE]** before the payoff or relief line
- **[CALM]** expert voice for features and logic
- **[ENERGY]** keep hook-level energy going into seconds 3 to 12 (her retention fell from 27% to 7% there)

### Lessons from her own numbers

Her track record is in the app's tracker (collection `scripts`): read it with `db_list` before writing. The Chef Preserve video is her first sale from a video ad on Trybe. This repo is public, so keep earnings out of its files.

Chef Preserve video (first sale from a video ad on Trybe; top of funnel, 40s): hook 27.2%, hold 15.5%, 181 clicks, 3.5% click rate, 1 order, 6.5s average watch. Retention: 27% at 0:03, 7% at the selling point (0:12), 1% at the CTA (0:36).
- Prove the hook's promise by second 3 to 5 (a demo beats setup lines).
- Put the reason to click by 10 to 15 seconds; almost nobody hears a 0:36 CTA.
- Aim for 20 to 30 seconds.
- One point per video. A second point (e.g. "works when the power's out") is a second video for a second person. It is a toolkit: Alaina says it her way, not word for word.

Every script also delivers:
- The same person in all 7 hook formats (so she can rotate hooks on one body).
- 2 to 3 genuinely different CONCEPTS from the same ANGLE (different setting, format or story), not reworded variations.
- The upload label: `ANGLE: [theme] | CONCEPT: [what was filmed]`.
- A format choice that isn't her last one (yapping, storytelling, street interview, podcast clip, talking head, educational, us vs them, skit, B-roll, mock doc, nature doc, courtroom, breaking news, musical, museum, heist).
- One strong colour in frame (what she wears, background or prop).

## Gate 6: pre-upload checklist (all must be yes)

1. Genuinely NEW: not a copy of a winner, and different from her own last video.
2. Hook stops the scroll: strong visual OR strong words.
3. Seconds 3 to 15 hold them: interesting AND congruent with the hook's promise.
4. **1 of 3, a specific person:** one person, with at least 3 qualifiers (gender, age, job or role, lifestyle, their situation).
5. **2 of 3, their pain:** one pain, as a moment you can film, said or shown in the first 10 seconds (the pain point stack is the only exception).
6. **3 of 3, their dream outcome:** what they are trying to get to, said out loud, and echoed in the close.
7. Got below the surface: the secret wish is in the script.
8. Level 100 throughout: no line could be said about any product to anyone.
9. Every feature is attached to this person's dream outcome or their pain gone (feature + so + outcome). No naked specs.
10. Awareness level and funnel stage known; message matches it.
11. Doesn't look like an ad: product held back 10 to 15s where possible; feels like a friend's post.
12. Believable coming from Alaina's real life.
13. Format varied from her recent videos.
14. 2 to 3 benefits / objection killers woven in.
15. Strong CTA: a reason to click, matched to the funnel stage, with the guarantee where there is one. Never vague, never fake scarcity.
16. Compliance: supports/helps, never cures/treats; facts match the brand exactly; disclosure where required.
17. Filming plan: good light, one bright colour, clean audio, sharp image.
18. Tight edit: every second from 3 to 30 earns its place, no dead air.
19. Labelled: ANGLE and CONCEPT written for the submission.
20. Not a dead hook, not a copy of anything already running.

Read your numbers afterwards: a 55% hook rate with 0.1% click-through means the wrong people are watching (rage bait). 28% hook rate with 1.5% click-through is the right people. Don't go viral for the wrong reason.

## Gate 7: the 10-reviewer ad panel

Run the script past all ten, in character, one at a time. Each gives a score out of 10, the exact line that loses points, and the fix. Where a reviewer is named after a marketer, it applies that person's published framework; never write it as if the real person said it.

1. **The sequence judge** (Colin Reich's lens; read as the customer named in Gate 1): Find all three parts in the script and quote the exact words: the specific person (count the qualifiers), their pain (a moment you could film?), their dream outcome (said out loud?). A part only counts if a viewer who never saw the brief would hear or see it. If any part is missing, vague or only implied, this score cannot be above 6. Do I feel seen in the first 3 seconds? Is the secret wish in there?
2. **Value equation** (lens built on Alex Hormozi's published value equation): Is the dream outcome big and vivid? Is the perceived likelihood proven on screen? Is the time delay short and the effort and sacrifice low? Does it hook, retain and reward?
3. **Hook specialist**: Is the hook a proven pattern pulled from top-performing videos (Gate 4b), done in one of the 7 formats? Specific person + pain, front-loaded? Visual and on-screen text set? Not a dead hook?
4. **Retention editor**: Seconds 3 to 12 are where viewers leave. Is the hook's promise proven by second 3 to 5? Pacing, cuts, no dead air? Names the exact second people would swipe.
5. **Meta media buyer**: Genuinely new vs what's running? Funnel stage and awareness level (Eugene Schwartz's five levels) matched? Will the call-out pull buyers, not rage-baiters? Would it get spend?
6. **Click and conversion lead**: Is there a reason to click by 10 to 15 seconds, not only at the end? Curiosity loop, anchoring, real scarcity, guarantee + offer, matched to the funnel stage the brief allows (top-of-funnel briefs get soft CTAs)?
7. **Consumer psychologist**: Below the surface? Is the secret wish emotionally true? Identity, relationships, self-image ("prepared, not paranoid")?
8. **UGC creative director**: Doesn't look like an ad? Every beat filmable, proof shown not told? Format, colour, setting, believable for Alaina?
9. **Voice and delivery coach**: Does it sound like Alaina? Delivery marks set (see Gate 5b), energy held from the hook into seconds 3 to 12?
10. **Brand and compliance lead**: Claims safe, facts exact, brand name spelled right in captions and on screen, no fake scarcity, platform policy and disclosure covered?

**Pass bar: all three parts of the sequence are quoted from the script, every reviewer scores 9 or 10, and the checklist is 20/20.** If anyone scores 8 or below, rewrite the flagged lines and run the whole panel again. Up to 3 rounds; if it still fails, say which reviewer is unhappy and why when you hand it over.

## Gate 8: the ChatGPT showdown

Claude cannot reach ChatGPT directly, so the showdown runs through Alaina:

1. Give her the **challenger prompt** (template in `content-bible/SHOWDOWN.md`, also the "Showdown" tab in the app): the full brief plus these rules, asking ChatGPT to write its best competing script.
2. She pastes ChatGPT's script back.
3. Judge both blind as Script A and Script B on the same 10-reviewer panel and checklist. Argue honestly: say where ChatGPT's version wins.
4. Ship the winner, or merge the strongest lines of both into one script, and run the merged script through Gates 6 and 7 again.

If Alaina says to skip the showdown for a script, skip it and say so on the script.

## What to hand over

In this order, short and scannable:
1. Gate 1 answers: the specific person, their pain, their dream outcome, the secret wish, then awareness, funnel, ANGLE | CONCEPT. Under the script, quote the words that carry each of the three parts.
2. The timed script with FILM and ON SCREEN notes.
3. The same person in all 7 hook formats.
4. 2 to 3 alternative concepts from the same angle.
5. Checklist result (20/20) and panel scores (all ten, with any fixes made).
6. The challenger prompt for ChatGPT, ready to copy (unless she skipped the showdown).
7. A tracker row: date, brand, product, person, pain, dream outcome, hook format, ANGLE | CONCEPT, funnel, checklist, panel lowest score, showdown result, status "Ready to film". If the claude-artifacts db tools are available, write it with `db_write` to artifact `d8f2736a-194a-4c86-b8a0-4859e1f282e1`, collection `scripts` (fields in `content-bible/README.md`), so it shows in the Tracker tab of the app.
8. The script in a copy-and-paste box and as a clean new PDF. When you change a script, say what changed, what was removed and why. Never drop a line silently.

## Never

- Write, or hand over, a script that is missing one of the three: a specific person, their pain, their dream outcome.
- Copy a winner, or someone else's video with her face on it.
- "Different" videos that are the same video with a few words changed.
- Open with the product and the discount (unless it is a deliberate bottom-of-funnel video).
- Naked features, level 1 lines, "hey guys", "you guys have to try this", "link below" on its own.
- A stunt hook with a weak middle.
- A claim that she's used the product, or that something happened to her, unless she or the brief said so. Write `[ASK: ...]` instead. This includes the "I'm returning this" and "that was me" lines.
- Medical or cure claims, invented specs, invented reviews, fake countdowns, "only 3 left".
- A person or story that isn't believable for Alaina.
