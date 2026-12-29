# Content agent

Finds what's working, writes the next reel, makes it, asks Alaina, posts it at 7pm, and learns from the result.

| Part | File |
|---|---|
| Morning run (all the agents) | `daily-task.md` |
| Comment replies | `replies-task.md` |
| Settings: accounts, time, keyword | `config.json` |
| Memory: hooks, topics, lessons, posts | `state/` |
| Reel maker | `studio/` |
| Finished reels | `reels/` |
| The guide people get for commenting AGENT | `guide/guide.pdf` |

## What it uses

Sandcastles (research), Planoly (drafts, posting, results, the keyword DM) and the Instagram connection (comments). The voice, captions and animation are free and run on the machine itself.

## Make a reel by hand

```
studio/setup.sh
cd studio
.venv/bin/python make_reel.py ../reels/2026-12-29-content-agent --stills   # quick check
.venv/bin/python make_reel.py ../reels/2026-12-29-content-agent            # full video, a few minutes
```

**Use your own voice:** record one file per line as `voice/01.wav`, `voice/02.wav` and so on inside the reel folder, then run it again. The captions and animation re-time themselves.

## reel.json

- `headline`: two lines, about 24 letters each. The first is coral.
- `panels`: background boxes. `tone` is red, blue or purple.
- `nodes`: boxes on the map, placed by centre `x`,`y`. Types: `agent` (356x100, `label`, `sub`, `tools`), `step` (108 square, `icon`, `label`, `tone`), `net` (round logo: instagram, tiktok, youtube, claude), `pic` (picture card, `size`, `scene`), `wall` (scrolling pictures).
- `edges`: `from`, `to`. Optional `sides` ("RL" = leaves right, arrives left), `bend`, `retry` (amber loop back), `loop` with `via` points.
- `beats`: one spoken line each. `say` is what is spoken and captioned. `focus` lists the nodes to visit, `at` when each starts (0 to 1), `pop` the card to show, `cam` a fixed camera. `view: "all"` zooms out. `view: "cta"` is the ending.
- `pop.kind`: `grid`, `cards`, `list`, `script`, `check`, `wave`, `frame`, `cover`, `phone`, `chat`, `stats`, `quote`. Copy an example from the first reel.

Fonts: Manrope and Poppins (SIL Open Font License). Logos: Simple Icons.
