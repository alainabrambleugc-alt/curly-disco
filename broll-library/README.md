# B-roll library

Cuts your long videos into 2–6 second clips, sorts them into folders, and gives you a
dashboard to search them and mark what you've used. Your originals are never changed.

## Set up (once)
1. Put this `broll-library` folder somewhere on your Mac with free space.
2. Make a folder called `Inbox` inside it and add **copies** of your videos and photos.
3. Open `broll-library` in Claude Code on your Mac and say:
   **"Process my inbox. Do 3 videos first and show me."**

## After that
- New footage: add it to `Inbox` and say "process my inbox".
- Browse: double-click `Open Dashboard.command`, or ask Claude to open the dashboard.
- Finding shots: "find 6 never-used vertical clips for a cozy morning reel".

## Good to know
- `Library/catalog.csv` opens in Numbers, Excel or Google Sheets. It's a copy, so make
  changes in the dashboard.
- Skipped parts are listed with a reason, and Claude can bring any of them back.
- Location data is removed from video clips. Photos are exact copies, so they keep theirs.
- Your footage and catalog stay out of GitHub.
- Claude sees still frames, not motion or sound, so check the `needs review` folder.
