# MVR Presets for Pixelhue P80

A small app that saves and recalls **multiviewer (MVR) presets** on a Pixelhue P80: which layout each MVR uses and what's in every box. Recall them from a web page (Mac, PC or iPad) or from a **Bitfocus Companion** button.

Tested on a P80 with firmware V1.3.0.

---

## 1. Install

Download the latest version from the **[Releases page](https://github.com/m2kb87/pixelflow-mvpresets/releases/latest)**:

- **Mac:** `MVR-Presets-…-mac-universal.dmg`. Open it and drag **MVR Presets** into **Applications**. (Works on Intel and Apple Silicon Macs.)
- **Windows:** `MVR-Presets-…-win-x64.exe`. Run it; it installs and opens the app.

Nothing else to install.

### First launch

The app isn't signed with a paid Apple / Microsoft certificate, so the first time your computer will warn you:

- **Mac:** it says Apple could not verify "MVR Presets". Click **Done**, then open **System Settings → Privacy & Security**, scroll down and click **Open Anyway** next to "MVR Presets", and confirm. You only do this once.
- **Windows:** "Windows protected your PC" → click **More info → Run anyway**. If Windows Firewall asks, click **Allow** (this lets an iPad or Companion reach the app).

## 2. Start the app

Open **MVR Presets** like any other app. The window shows the presets page.

**Leave the app open** while you use Companion buttons or the iPad. Closing the window quits the app.

Old version still running? Close its Terminal / command window first: both use port 3000.

## 3. Connect to the processor

1. Click **Processor…** (top right), type the P80's IP address and click **Save & connect**.
2. The dot at the top turns **green** when connected. The IP is remembered next time.

**At a new venue**, just change the IP in **Processor…**.

**From an iPad:** in the app choose **File → Copy Address (for iPad / Companion)**, pick the address on the show network and open it on the iPad. On a Mac you can also use the computer's name, which doesn't change between networks: `http://<computer-name>.local:3000`. To find the name, look in **System Settings → General → Sharing**, at the bottom.

## 4. Make presets

**Capture what's on screen:** set a multiviewer up in PixelFlow, then click **Capture as preset** on that MVR, type a name and click **Save**.

**Build one:** click **+ New preset**, pick the multiviewer and a layout, then tap each box and choose its source. Boxes left empty are filled by the processor.

Colors match PixelFlow: **red** boxes take a screen's PGM, **green** boxes take PVW, **blue** boxes take inputs.

**Recall:** click **Recall** on a preset. A message confirms it, and lists any box it had to skip and why.

### Things the processor decides (not the app)

- **A source can only be in one multiviewer box at a time, across both MVRs.** If a preset for MVR 2 wants a source that MVR 1 is showing, that box is skipped (the editor warns you with "on MVR 1 now").
- **Box sizes and positions come from the layout.** For a different arrangement, make a custom layout in PixelFlow. It shows up in the app's Layout list.
- **Disabled inputs** don't appear in the list.

## 5. Companion buttons

1. In Companion, add the **Generic: HTTP Requests** connection. Leave its Base URL empty.
2. In the app, click **Copy** next to a preset to copy its URL, for example `http://10.0.0.237:3000/recall/show-open`.
3. On a Companion button, add a press action **Generic HTTP: GET** and paste that URL.

Tips:
- If Companion runs **on the same computer** as this app, use `http://localhost:3000/recall/...`. That never changes.
- If Companion is on another computer, make a Companion custom variable (e.g. `mvr_app` = `http://10.0.0.237:3000`) and use `$(internal:custom_mvr_app)/recall/show-open` in each button. At a new venue, update the one variable.
- Renaming a preset keeps its URL, so buttons keep working. Deleting a preset breaks its buttons.

## Troubleshooting

| Problem | Fix |
|---|---|
| Red dot / "Can't reach processor" | Check the IP in **Processor…**, and that this computer is on the P80's network. |
| "Port 3000 is already in use" | The old version (Terminal / command window) is still running. Close it and open the app again. |
| Companion button does nothing | The app has to be open. Check it's running and the address in the button matches **File → Copy Address**. |
| iPad can't open the page | Use an address from **File → Copy Address**, make sure the iPad is on the same network, and (Windows) allow the app through the firewall. |
| A box was skipped | The message says why: usually the source is on the other MVR, or there was no free source to create that box. |

## Where things are saved

Your presets and processor IP are kept outside the app, so updating the app keeps them. **File → Show Presets Folder** opens it:

- Mac: `~/Library/Application Support/MVR Presets`
- Windows: `%APPDATA%\MVR Presets`

In that folder:
- `presets.json`: your presets. Copy this file to back them up or move them to another computer (then use **File → Import Presets…**).
- `settings.json`: the processor IP.
- To use a port other than 3000, create `app.json` there containing `{ "port": 3001 }` and restart the app.

**Coming from the old version (1.x)?** Choose **File → Import Presets…** and pick `presets.json` from the old folder's `data` folder.

## Old version (Node.js)

The original "double-click start.command / start.bat" version still works. See [legacy/README.md](legacy/README.md).

## For developers

```
npm install
npm run app        # run the desktop app from source
npm start          # run just the server (no window)
npm test
npm run dist       # build the installer for this computer into dist/app
```

Releases: bump `version` in package.json, commit, then push a tag (`git tag v2.0.0 && git push origin v2.0.0`). GitHub Actions builds the Mac and Windows installers and attaches them to a release.

## Support

MVR Presets is free. If it helps your shows, you can buy me a coffee:

<a href="https://buymeacoffee.com/m2kb87"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="40"></a>
