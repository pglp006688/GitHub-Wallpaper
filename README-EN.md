GitHub Wallpaper is a lightweight Chrome extension that lets you add custom wallpapers to GitHub pages with controls for overlay color and transparency. This extension allows you to set a background image on GitHub pages and adjust how it looks with opacity and overlay color (scrim). Your settings are saved to browser storage, so they stay in effect even after reloading the page.

Features:
- Injects a fixed-viewport wallpaper layer on https://github.com/* pages.
- Upload and use custom images (data URLs).
- Adjust background brightness (0–100%).
- Optional overlay color (solid/transparent) selectable via color picker or preset colors.
- Toggle background display on/off.
- Settings are saved in chrome.storage (sync/local), and the extension listens for changes and updates the page in real time.

Installation (Dev/Test):
- Chrome extension management page: chrome://extensions/ (or Edge’s extension page).
- Turn on “Developer mode” at the top right.
- Click “Load unpacked” and select the root directory of the repo (the folder with manifest.json).
- After installing, find the extension icon in the browser toolbar and open the popup panel for settings and file uploads.

How to Use:
- Click the extension icon in the browser toolbar to open the popup.
- Upload a wallpaper. If a background has already been uploaded, check “Use custom background.”
- Choose a file:
  - Images: any common image format (will be saved locally as a data URL).
- Drag the “scrim” to adjust background visibility.
- Use the “Overlay Color” picker or preset buttons to adjust overlay color (to tint or darken the background). Overlay transparency automatically adjusts based on background opacity (1 - background opacity).
- To clear the uploaded custom background, click “Clear Custom Background.”
- The page listens for storage changes and updates automatically; if it doesn’t take effect immediately, refresh the GitHub page.

FAQ & Troubleshooting:
- Can't see the list after uploading:
  - First, make sure the extension is enabled (chrome://extensions/).
  - Make sure “Use custom background” is checked in the popup.
  - On GitHub Pages, press F12 to open dev tools, and look for elements #gh-wallpaper-root (scrolling element) or #gh-wallpaper-scrim (overlay). If they exist but aren’t visible, try temporarily changing #gh-wallpaper-root CSS z-index to a higher value (like 99999) to test if it shows.
  - Check storage values in the Console:
chrome.storage.sync.get(['gh_bg_enabled','gh_bg_opacity','gh_bg_use_custom','gh_bg_overlay_color'], console.log); chrome.storage.local.get(['gh_bg_custom_dataurl','gh_bg_custom_mediatype','gh_bg_custom_video_url'], console.log);

Conflicts with GitHub Pages styles:

The extension tries to make common content containers transparent to show the background, but GitHub’s DOM can change at any time; if some pages don’t show through, you need to add selectors based on the target page structure.

Development
Example directory structure (with main files):

manifest.json
src/
content-github.js # Injected script: apply wallpapers, listen to storage, handle SPA navigation
styles/github.css # Injected styles (wallpaper container and overlay styles, page transparency rules)
popup/
popup.html
popup.js

Author: pglp006688
