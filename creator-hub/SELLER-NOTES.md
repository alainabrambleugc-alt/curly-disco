# Creator Hub: seller notes (for you, not the buyer)

## What to upload to Stan Store / Gumroad
1. `creator-hub.html`: the product.
2. `quick-start-guide.pdf`: the 1-page buyer guide.

Zip them together (for example `Creator-Hub-v1.0.0.zip`) or upload them as two files.

## Before you sell: edit 2 places (2 minutes)
Put your shop name where it says `[YOUR SHOP NAME]`:

- **creator-hub.html**: open it in any text editor (TextEdit in plain-text mode, Notepad or VS Code). Near the top of the `<script>` section, find:
  ```js
  shop: '[YOUR SHOP NAME]',
  supportEmail: '',
  ```
  Change them to your shop name and, if you want, a support email.
- **quick-start-guide.html**: change `© 2026 [YOUR SHOP NAME]` near the bottom. Then make a new PDF: open the file in Chrome, press Print, pick "Save as PDF", set Margins to None, and turn Background graphics on.

## Shipping an update later
1. Raise `version` in `PRODUCT` and add an entry at the top of `CHANGELOG` (both are near the top of the script).
2. Keep `STORE_KEY` the same so buyers' data still loads.
3. Re-upload. Buyers download a backup, open the new file and restore. The guide explains this.

## What's true and safe to say in your listing
- One HTML file. Works offline. No login, no account, no subscription, no paid tools.
- Saves automatically in the buyer's browser (local storage). Nothing is sent anywhere, and there's no tracking.
- Pages: Home KPI dashboard, Brand Deals, Media Kit, Launch Planner, Business Planner (week, month and year), Brand Kit, plus a 5-minute setup.
- Media kit copies as text and saves as a 1-page PDF.
- Buyers can restyle the whole hub with colors and 3 fonts. There are 6 preset looks.
- Backup and restore with a JSON file. Undo after deletes.
- Mobile-first with a bottom tab bar and a "Start here" help box on every page.

## Honest limits to mention (fewer refund requests)
- Data lives in one browser on one device. It does **not** sync between phone and laptop. Backups move it.
- Clearing browser data erases it unless the buyer has a backup.
- On iPhone and iPad, the Files app preview may not keep data. It works best opened in a full browser. The hub shows a red "Saving is OFF" bar when it can't save.
- Fonts are built-in device fonts (so it works offline). They can look slightly different on each device.
