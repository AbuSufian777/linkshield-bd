# CatLink Guard — Chrome extension

Check a link before you tap it, without leaving the page.

- Click the shield: checks the tab you are on.
- Paste any link into the popup: same detector as the website,
  risk score 0–100 with reasons in English or Bangla.
- Right-click a link → **Check with CatLink Guard**: score shows on
  the toolbar badge and in the popup.

Everything runs on your device. The extension asks for three
permissions only: `activeTab` (read the current tab address when you
click), `contextMenus` (the right-click item) and `storage`
(language — 8 languages incl. Arabic RTL — + last checked link, on this device). No tracking, no
account, no password access, nothing sent to a server.

## Install (not on the Web Store yet)

1. Download `LinkShield-BD-extension.zip` from the repo root and unzip it.
2. Open `chrome://extensions`.
3. Turn on **Developer mode** (top-right).
4. **Load unpacked** → pick this folder (the one with `manifest.json`).
5. Pin the shield from the puzzle-piece menu.

Works in Chrome and other Chromium browsers (Edge, Brave) on Windows, Mac and Linux. On Linux: unzip, open `chrome://extensions`, turn on Developer mode, Load unpacked, pick this folder.

Full toolkit: https://abusufian777.github.io/linkshield-bd/

Telegram bot links are understood too: official t.me/telegram.me bots are not flagged just for being bots, fake Telegram domains are called out, and a bot asking for OTP/password/seed phrase is high risk.
