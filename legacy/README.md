# Old version: run with Node.js (no desktop app)

Before 2.0.0, MVR Presets ran from a Terminal / command window instead of as an app. That way still works and is kept here for anyone who wants it (for example on a computer that can't install apps). **Most people should use the desktop app instead:** see the main README.

It runs the same app (same page, same Companion URLs). Only the way you start it is different.

## Install (once)

1. Install **Node.js** LTS from https://nodejs.org (default options).
2. Download this project (on GitHub: **Code → Download ZIP**) and unzip it somewhere you'll keep it.

## Start it

- **Mac:** double-click **`legacy/start.command`**. The first time, if macOS won't open it: **right-click → Open → Open**.
- **Windows:** double-click **`legacy\start.bat`**. If Windows says "Windows protected your PC": **More info → Run anyway**. If the firewall asks, click **Allow**.

Leave the window open while you use the app. Open **http://localhost:3000** in a browser.

Don't run this and the desktop app at the same time: they both use port 3000.

## Where things are saved

- `data/presets.json` (in the project folder, not in `legacy/`): your presets.
- `data/settings.json`: the processor IP.
- `.env` (made on first start from `legacy/.env.example`): change `PORT=` here to use a port other than 3000.

**Moving to the desktop app:** open the app, choose **File → Import Presets…** and pick `data/presets.json`.

## Building the old zip

`npm run package:legacy` makes `dist/mvr-presets-node-<version>.zip`.
