---
name: reel-toolkit
description: Put animated effects (3D book, card flip, cutouts, taped photos, hooks, count-ups, comment bubbles, name tags, CTAs) on a vertical video clip. Use when the user gives a clip and says things like "make it a 3D book", "flip it like a card", "count up to the number", "open with a big hook", or pastes a request copied from the Reel toolkit page.
---

# Reel toolkit

The effects live in `reel-toolkit/effects.js`. Read it for each effect's `id`, its `say` phrase, and the `fields` it takes. The renderer needs ffmpeg and Playwright (`npm i playwright && npx playwright install chromium` if missing).

1. Match what the user said to an effect by `say`, `name` or the effect id in a pasted request.
2. Write an `edit.json` next to the clip:

```json
{
  "clip": "clip.mp4",
  "out": "clip-edited.mp4",
  "color1": "#a402cf",
  "color2": "#0df1d6",
  "items": [
    {"effect": "hook", "at": 0, "dur": 3, "fields": {"text": "Nobody tells you this part"}},
    {"effect": "taped", "at": 5, "dur": 4, "photo": "me.jpg", "fields": {"note": "day 1"}}
  ]
}
```

3. Run `node reel-toolkit/render.mjs edit.json`. Paths are relative to `edit.json`.
4. Pull a few frames with ffmpeg and look at them: text must not cover a face or run off the frame. Fix and render again if it does.
5. Give the user the finished file. Never overwrite the original clip, and never post it.

Notes
- `at` and `dur` are seconds. Most effects need 3 to 4 seconds to finish. `flash` needs 0.7 seconds a word.
- Lists use `|` between lines. `split` takes `photo` (before) and `photo2` (after). `felt` needs a PNG with the background removed.
- Use the user's own words and real numbers. Never keep the sample text from the menu, and never make up a stat or a quote.
- Without `clip`, effects render on a plain `background` color.
- To add an effect, add one `add(...)` line in `effects.js` (plus CSS in `effects.css`). Animate with CSS only, and size in `cqw`, so the renderer can step through it.
