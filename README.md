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

- fake brand domains, like `bkash-bonus-free.xyz`
- bait words (free, prize, verify, scholarship…) on unofficial domains
- shortened links that hide the real destination
- raw IP addresses, punycode (`xn--`), too many hyphens/subdomains
- missing HTTPS and `@` tricks that hide the real site

Known official domains (bkash.com, nagad.com.bd, uiu.ac.bd, gov.bd,
edu.bd…) are recognised, so real links do not get flagged by mistake.

**2. Password strength checker + generator**
Scores a password and tells you exactly what to fix. Common words like
`dhaka`, `bangladesh` or `123456` are capped as weak, because attackers
try those first. The generator uses the browser's secure random source
(`crypto.getRandomValues`), not `Math.random`.

**3. Encode / decode toolkit**
Base64, hex, URL encoding and ROT13, with a small guesser that tells you
what a mystery string probably is. It also reminds you of the important
part: encoding is **not** encryption. Anyone can decode Base64.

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

The tests cover fake vs real bKash domains, IP login links, shorteners,
weak/strong passwords, and encode/decode round-trips including Bangla
text.

## How it works

Plain HTML, CSS and JavaScript — three files. The checking logic in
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

- [ ] Bangla (বাংলা) language toggle
- [ ] Check where a shortened link really goes
- [ ] QR code link checking (scan before you pay)
- [ ] Browser extension version

## Author

Abu Sufian — CSE student, United International University, Dhaka.
Interested in cybersecurity and AI agents.

## License

MIT — use it, share it, teach with it.
