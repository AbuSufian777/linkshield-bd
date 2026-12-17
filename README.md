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

- fake brand domains, like `bkash-bonus-free.example`
- look-alike spellings (`g00gle`, `bkahs`) and brand names parked as a
  subdomain of someone else (`bkash.com.evil.example`)
- bait words (free, prize, verify, scholarship…) on unofficial domains
- shortened links, redirect parameters and unusual ports
- app/file downloads (`.apk`, `.exe`…) from a chat link
- cheap throwaway domain endings (`.xyz`, `.top`, `.click`…)
- raw IP addresses, punycode (`xn--`), too many hyphens/subdomains
- missing HTTPS and `@` tricks that hide the real site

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

**2. Password strength checker + generator**
Scores a password, estimates its entropy in bits, and tells you
exactly what to fix. Common words like `dhaka`, `bangladesh` or
`123456` are capped as weak, because attackers try those first, and a
birth year in the password gets called out. Show/hide toggle included.
The generator (12–32 characters, your choice) uses the browser's
secure random source (`crypto.getRandomValues`), not `Math.random`.

**3. Encode / decode toolkit**
Base64, hex, URL encoding, ROT13, JWT payload reading (with a clear
"signature NOT verified" warning) and SHA-256 hashing, with a guesser
that tells you what a mystery string probably is and one-tap copy. It
also reminds you of the important part: encoding is **not**
encryption. Anyone can decode Base64.

**Bangla / English.** One tap switches the whole page — buttons,
explanations and every risk reason — between English and বাংলা. The
choice is remembered on the device.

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
and encode/decode round-trips including Bangla text.

## How it works

Plain HTML, CSS and JavaScript — the whole app is `index.html` plus
`app.js`, no build step and no dependencies, so a fork has to beat the
features, not the setup. The page carries SEO/Open Graph metadata,
structured data, an inline PWA manifest and icon, skip-link, labels,
live regions and keyboard focus styles. (No service worker: a single
file cannot register one, so "install" support varies by browser —
the page itself still works fully offline once loaded.) The checking logic in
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
- [ ] Check where a shortened link really goes (needs a server, so it
      would break the nothing-leaves-your-device rule — still thinking)
- [ ] Browser extension version

## Author

Abu Sufian — CSE student, United International University, Dhaka.
Interested in cybersecurity and AI agents.

## License

MIT — use it, share it, teach with it.
