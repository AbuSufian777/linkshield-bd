# 🛡️ LinkShield BD

Check a link before you tap it.

I kept seeing friends and family get "free bKash bonus", "scholarship"
and "account verify" links on Messenger and WhatsApp. Most of them are
fake. So I built a small tool that explains, in plain words, why a link
looks risky — before anyone logs in or sends a PIN.

Everything runs in your browser. Nothing you type is sent to a server,
which matters most for the password checker.

## What it does

**1. Phishing link checker**
Paste a suspicious link and get a risk score (0–100) with reasons, not
just a red/green light. It checks for:

- fake brand domains, like `bkash-bonus-free.example` — 50+ brands
  watched, Bangladeshi (bKash, Nagad, Rocket, Upay, Daraz, Pathao,
  Grameenphone…) and global (Google, Facebook, PayPal, Binance…),
  including brand names glued to bait words (`bkashbonus`), split with
  hyphens (`b-kash`), or hidden in the page path (`evil.example/bkash`)
- look-alike spellings (`g00gle`, `bkahs`), Cyrillic/Greek homograph
  letters that look Latin, invisible/zero-width characters, punycode
  (`xn--`), and brand names parked as a subdomain of someone else
  (`bkash.com.evil.example`)
- bait words (free, prize, verify, scholarship, উপবৃত্তি, বোনাস…) on
  unofficial domains — matched as whole words, so "shopping" does not
  trip "pin" and "pineapple" is not "apple"
- dangerous schemes (`javascript:`, `data:`, `blob:`, `file:`,
  `intent:`), `@`/credential tricks, backslash tricks, encoded or
  double-encoded hosts and paths
- shortened links, free user-content hosting (netlify.app, vercel.app,
  sites.google.com…), open redirects to another site (including
  encoded and `javascript:` redirects), and unusual ports
- app/file downloads (`.apk`, `.exe`…) and double extensions
  (`.pdf.exe`) from a chat link
- cheap throwaway domain endings (`.xyz`, `.top`, `.tk`, `.zip`…)
- raw IP addresses in every costume (dotted, IPv6, hex `0x7f000001`,
  octal, single-number, private/local), random-looking
  malware-style domains, too many hyphens/subdomains
- sensitive paths (`/otp`, `/kyc`, `/verify`) and secrets carried in
  the link itself (`?pin=…`, `?token=…`) on unofficial domains
- missing HTTPS

Signals combine: a copied brand name alone is a warning, but brand +
bait words, brand on free hosting, or brand + throwaway ending is
high risk. Official domains are recognised (including official short
links like `wa.me` and `youtu.be`) and small noise on them is capped,
so real links stay green — while severe tricks (credentials in the
link, script redirects) are never excused, even on a trusted host.

One-tap **scam examples** show what a fake bKash bonus, a fake
scholarship and a shortened link look like, next to the real site.
Every result can be copied or shared as a plain-text report — handy
for warning a family group chat. Recent checks are kept in a small
history **on your device only** (localStorage), with a clear button.

**QR code checking.** Upload or paste a QR screenshot and the link
inside is checked before you open it, using the browser's built-in
`BarcodeDetector` — no library, nothing uploaded. (Chrome / Edge;
other browsers say so honestly instead of failing silently.)

Known official domains (bkash.com, nagad.com.bd, uiu.ac.bd, gov.bd,
edu.bd…) are recognised, so real links do not get flagged by mistake.

**2. Scam message analyzer + bulk link check**
Paste the whole suspicious SMS / Messenger / WhatsApp text — not just
the link. LinkShield pulls out every link inside (including bare
domains with no `https://`), checks each one, and scores the message
itself for pressure tricks: urgency ("today only", "account will be
blocked"), prize/free-money bait, PIN/OTP/password requests,
verify/login/claim pushes, trusted-name impersonation (bKash, bank,
university, government — English, Bangla and Banglish), advance-fee
asks, and personal mobile numbers instead of an official helpline.
The riskiest link drives most of the score, so a sweet message with a
nasty link still comes out red.

**Bulk check** takes up to 20 links (one per line), sorts them
riskiest-first with a high / careful / okay summary, and every result
is one tap away from the full single-link report. Single, message and
bulk reports can all be **downloaded as a .txt file**, copied, or
shared — ready to warn a family group chat.

Small quality-of-life bits: a calm **light theme** next to the dark
poster look (remembered on the device), keyboard shortcuts
(`/` link box, `Alt+M` message analyzer, `Alt+L` language,
`Ctrl+Enter` to run), and an honest note that domain age/owner
cannot be checked offline.

**3. Password strength checker + generator**
Scores a password, estimates its entropy in bits, and tells you
exactly what to fix. Common words like `dhaka`, `bangladesh` or
`123456` are capped as weak, because attackers try those first, and a
birth year in the password gets called out. Show/hide toggle included.
The generator (12–32 characters, your choice) uses the browser's
secure random source (`crypto.getRandomValues`), not `Math.random`.

**4. Encode / decode toolkit**
Base64, hex, URL encoding, ROT13, JWT payload reading (with a clear
"signature NOT verified" warning) and SHA-256 hashing, with a guesser
that tells you what a mystery string probably is and one-tap copy. It
also reminds you of the important part: encoding is **not**
encryption. Anyone can decode Base64.

**Bangla / English.** One tap switches the whole page — buttons,
explanations and every risk reason — between English and বাংলা. The
choice is remembered on the device.

## Install it (Android APK · iPhone · Windows · Mac · Linux)

Live: https://abusufian777.github.io/linkshield-bd/

There is **one download button at the top** — and once you have
downloaded/installed, it disappears, so nobody downloads twice.

- **Android (parents/murubbi-friendly):** tap **⬇ Download APK** at
  the top. It downloads the real app file
  ([LinkShield-BD.apk](https://github.com/AbuSufian777/linkshield-bd/releases/latest/download/LinkShield-BD.apk)
  from the GitHub Release). Open the downloaded file and allow
  *install from this source* once — after that it is a normal app icon,
  no browser needed. The app checks for new versions in the
  background on open and updates itself; no reinstalling.
- **iPhone / iPad:** the same top button shows the steps — open in
  **Safari** → **Share** → *Add to Home Screen* → *Add*. (Apple does
  not allow APK/sideload installs.)
- **Windows / Mac / Linux:** the same top button installs the web app
  in Chrome/Edge (or use the address-bar install icon).

Tap **↗ Share** (top bar or footer) to send LinkShield to friends
and family — it opens the phone share sheet (Messenger, WhatsApp, …),
or copies the live link where sharing is not available.

Once downloaded or installed, the top button hides itself (the page
detects the installed app / APK and remembers the download on that
device). If a download was cancelled, a small *"APK did not download?
Show button again"* link at the very bottom brings it back.
Links and passwords still run only on-device and are never sent
anywhere; the only exception is the anonymous public totals below.

## Public totals — total users, opens and time (anonymous)

The bottom card shows three totals **everyone can see**: approximate
total users, total opens, and total time used. Counting uses the free
[Abacus](https://abacus.jasoncameron.dev/) counter API — just "+1"
requests, with **no name, account, device ID, fingerprint, link or
password** ever sent. "Users" means first-time browsers/devices, so it
is approximate, and because the counters are public anyone could in
principle inflate them — treat them as a friendly community number,
not exact analytics. The counter service necessarily sees the request
IP address, like any website. There is no visible opt-out button in
the card; Do Not Track / Global Privacy Control are respected, and a
previously stored opt-out on a device still stops future counting
(past anonymous +1s cannot be removed, because nothing identifies
them).

## Updates — how a new version reaches your phone

Current version: **v1.8.2** (shown at the bottom of the page).

No app store, no reinstalling. When a new version is published:

1. Open the installed app (or the live site) with internet. It checks
   for updates by itself — on open, when you come back to the tab,
   when you come back online, and every 30 minutes while open.
2. If a new version is waiting, a banner appears:
   *"✨ A new version of LinkShield BD is ready."*
3. Tap **Update now** — the app reloads once and you are on the new
   version. Tap **Later** and nothing changes until you are ready;
   the update never swaps code while you are typing.
4. In a hurry? Scroll to the bottom and tap **↻ Check for updates**.
   It tells you honestly: new version found, already on the latest
   (with the version number), or no internet.
5. Offline? The old version keeps working fully. The update simply
   waits until you are online again.

The Android APK also updates itself in the background: it checks the
live version on open/resume and reloads with the newest release — no
new APK download needed for normal updates.

### আপডেট — নতুন সংস্করণ ফোনে কীভাবে পৌঁছায়

বর্তমান সংস্করণ: **v1.8.2** (পেজের একদম নিচে দেখা যায়)।

অ্যাপ স্টোর লাগবে না, আবার ইনস্টলও করতে হবে না। নতুন সংস্করণ এলে:

1. ইন্টারনেটসহ ইনস্টল করা অ্যাপ (বা লাইভ সাইট) খুলুন। অ্যাপ নিজেই
   আপডেট যাচাই করে — খোলার সময়, ট্যাবে ফিরে এলে, অনলাইনে ফিরলে,
   আর খোলা থাকলে প্রতি ৩০ মিনিটে।
2. নতুন সংস্করণ তৈরি থাকলে একটি ব্যানার আসবে:
   *"✨ LinkShield BD-এর নতুন সংস্করণ তৈরি।"*
3. **এখন আপডেট করুন** চাপুন — অ্যাপ একবার রিলোড হয়ে নতুন সংস্করণে
   চলে যাবে। **পরে** চাপলে কিছুই বদলাবে না; লেখার মাঝখানে কখনো
   কোড বদলে যায় না।
4. তাড়া থাকলে একদম নিচে গিয়ে **↻ আপডেট যাচাই করুন** চাপুন। সৎভাবে
   জানিয়ে দেবে: নতুন সংস্করণ পাওয়া গেছে, সর্বশেষ সংস্করণেই আছেন
   (সংখ্যাসহ), অথবা ইন্টারনেট নেই।
5. অফলাইন থাকলে পুরনো সংস্করণ পুরোপুরি চলতে থাকে। অনলাইনে ফিরলেই
   আপডেটটি পেয়ে যাবেন।

Android APK-ও background-এ নিজে update হয়: খোলার সময় live version
যাচাই করে নতুন release reload করে — সাধারণ update-এর জন্য আবার
APK ডাউনলোড লাগবে না। উপরে একটাই **⬇ APK ডাউনলোড** বোতাম থাকে;
ডাউনলোড/ইনস্টল হয়ে গেলে সেটি নিজে চলে যায়।


## Try it

No build step, no dependencies. Just open the file:

```bash
git clone https://github.com/AbuSufian777/linkshield-bd.git
cd linkshield-bd
# open index.html in your browser, or:
npx serve .
```

Or enable GitHub Pages on this repo (Settings → Pages → main branch)
and share the live link with your family group.

## Run the tests

```bash
node tests/test.js
# All tests passed.
```

The tests cover fake vs real bKash domains, typosquats and look-alike
spellings, subdomain tricks, `.apk` downloads, IP login links,
shorteners, Bangla/English reason parity, share-report text, history
dedupe/cap, weak/strong passwords and entropy, JWT decoding, SHA-256,
and encode/decode round-trips including Bangla text. The strengthened
detector suite adds a 40-link official-domain false-positive check
(real bKash/Google/Daraz/login pages must stay low risk), dangerous
schemes, homograph and zero-width tricks, obfuscated IPs, brand fakes
across Bangladeshi and global brands, free-hosting combinations,
encoded/script redirects, double-extension downloads and
random-looking domains. The message/bulk suite adds scam SMS in
English and Bangla, a normal class message that must stay low risk,
link extraction from chat text (bare domains, de-duplication, emails
are not links), and bulk counts / sorting / the 20-link cap.

## How it works

Plain HTML, CSS and JavaScript — the whole app is `index.html` plus
`app.js`, no build step and no dependencies, so a fork has to beat the
features, not the setup. The page carries SEO/Open Graph metadata,
structured data, a real PWA manifest (`manifest.webmanifest`), a
service worker (`sw.js`) that caches the app shell for offline use,
PNG/SVG icons, skip-link, labels, live regions and keyboard focus
styles. The checking logic in
`app.js` is rule-based and explainable on purpose: a student should be
able to read the code and understand *why* a link was flagged. That is
also the limit of the tool. It cannot know about a brand-new scam domain
with a clean name, so it says "looks okay", never "100% safe".

## Screenshot

Dark, mobile-first single page with three cards: link checker with a
risk score and reason list, password checker with a strength bar, and
the encode/decode box. See `docs/screenshot-description.md` for the
exact layout to capture for the repo page.

## Roadmap

- [x] Bangla (বাংলা) language toggle — full page, including reasons
- [x] QR code link checking (scan before you pay)
- [x] Scam examples, shareable reports, on-device history
- [x] Look-alike/typosquat and subdomain-trick detection
- [x] Strengthened detector: 50+ brands, homographs, dangerous schemes,
      obfuscated IPs, free-hosting and redirect tricks, official-domain
      false-positive test suite
- [ ] Check where a shortened link really goes (needs a server, so it
      would break the nothing-leaves-your-device rule — still thinking)
- [x] Scam SMS/message analyzer (paste the whole text)
- [x] Bulk link check (up to 20), downloadable .txt reports
- [x] Calm light theme + keyboard shortcuts
- [x] Shield Assistant chatbot — floating chat, rule-based Bangla/English
      answers about phishing, OTP/PIN, bKash and passwords; paste a link
      in the chat and it is checked with the same detector (no external API)
- [x] One top download button — Android APK from GitHub Release (hides after download/install) + PWA install on iPhone/desktop
- [x] In-app updates — update banner, version display, check-for-updates button (Bangla/English)
- [ ] Browser extension version

## Author

Abu Sufian — CSE student, United International University, Dhaka.
Interested in cybersecurity and AI agents.

## License

MIT — use it, share it, teach with it.
