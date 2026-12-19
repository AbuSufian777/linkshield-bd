// Run with: node tests/test.js
const assert = require("assert");
const { checkUrl, checkPassword, makePassword, codecs, guessEncoding, defangUrl, urlAnatomy, confidenceFor } = require("../app.js");

// fake bKash link should be high risk
let r = checkUrl("https://bkash-bonus-free.xyz/claim");
assert(r.score >= 60, "fake bkash link should be high risk, got " + r.score);

// real site should look okay
r = checkUrl("https://www.bkash.com");
assert(r.score < 30, "real bkash should be low risk, got " + r.score);

// raw IP + http is risky
r = checkUrl("http://185.22.10.4/login");
assert(r.score >= 50, "IP login link should be risky, got " + r.score);

// shortener gets flagged
r = checkUrl("https://bit.ly/3abcXYZ");
assert(r.reasons.join(" ").includes("Shortened"), "shortener should be flagged");

// invalid input does not crash
r = checkUrl("not a link :::");
assert.strictEqual(r.ok, false);

// passwords
assert(checkPassword("123456").score <= 25, "123456 must be very weak");
assert(checkPassword("River#Moonlight2026!").score >= 55, "long mixed password should score well");
assert(checkPassword("Dhaka2026!").score <= 25, "common place name should be capped");
assert.strictEqual(makePassword(16).length, 16);

// codecs round-trip, including Bangla text
const msg = "Hello Dhaka, হ্যালো";
assert.strictEqual(codecs.base64Decode(codecs.base64Encode(msg)), msg);
assert.strictEqual(codecs.hexDecode(codecs.hexEncode(msg)), msg);
assert.strictEqual(codecs.urlDecode(codecs.urlEncode(msg)), msg);
assert.strictEqual(codecs.rot13(codecs.rot13("Secret")), "Secret");
assert(guessEncoding("48656c6c6f").includes("hex"));
assert(guessEncoding("SGVsbG8=").includes("Base64"));

console.log("All tests passed.");

// ---- advanced edition ----
const adv = require("../app.js");

// look-alike / typosquat spellings
assert(adv.checkUrl("https://bkahs.example/login").score >= 30, "typosquat bkahs flagged");
assert(adv.checkUrl("https://g00gle.example/login").score >= 30, "look-alike g00gle flagged");
// brand parked as subdomain of someone else
let sub = adv.checkUrl("https://bkash.com.evil.example/login");
assert(sub.score >= 60 && sub.reasons.join(" ").includes("subdomain"), "subdomain trick flagged");
// app download + risky tld + redirect + weird port
assert(adv.checkUrl("https://free-bonus.xyz/app.apk").score >= 60, "apk download high risk");
assert(adv.checkUrl("https://example.com:8080/login").reasons.join(" ").includes("port"), "odd port noted");
assert(adv.checkUrl("https://example.com/?redirect=https://evil.example").reasons.join(" ").includes("redirects"), "redirect noted");
// trusted subdomain still fine, spaces invalid
assert(adv.checkUrl("https://www.bkash.com/help").score < 30, "trusted path ok");
assert.strictEqual(adv.checkUrl("bkash bonus free").ok, false);
// Bangla reasons line up with English
let fake = adv.checkUrl("https://bkash-bonus-free.example/claim");
assert.strictEqual(fake.reasons.length, fake.reasonsBn.length);
assert(fake.levelBn.length > 0);
// report copy/share text, both languages
let rep = adv.buildReport("https://bkash-bonus-free.example/claim", fake, "en");
assert(rep.includes("LinkShield BD") && rep.includes(String(fake.score)));
assert(adv.buildReport("x", fake, "bn").includes("রিপোর্ট"));
// history dedupe + cap, newest first
let hist = adv.addHistory([{ url: "a", score: 1 }, { url: "b", score: 2 }], { url: "a", score: 9 }, 20);
assert.deepStrictEqual(hist.map(h => h.url), ["a", "b"]);
hist = adv.addHistory(Array.from({ length: 25 }, (_, i) => ({ url: "u" + i, score: i })), { url: "new", score: 0 }, 20);
assert.strictEqual(hist.length, 20);
assert.strictEqual(hist[0].url, "new");
// password entropy + year warning
assert(adv.entropyBits("River#Moonlight2026!") > adv.entropyBits("abc123"));
assert(adv.checkPassword("MyPass2007!x").tips.join(" ").includes("year"));
// JWT payload decode + guesser
const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJuYW1lIjoiU3VmaWFuIiwicm9sZSI6InN0dWRlbnQifQ.signature";
assert(adv.codecs.jwtDecode(jwt).includes("Sufian"));
assert(adv.codecs.jwtDecode(jwt).includes("NOT verified"));
assert(adv.guessEncoding(jwt).includes("JWT"));
// hex decode rejects junk instead of producing garbage
assert.throws(() => adv.codecs.hexDecode("zz11"));


// ---- strengthened detector ----
// official domains must NOT be flagged (false-positive suite)
const official = [
  "https://www.bkash.com", "https://www.bkash.com/help/login",
  "https://bkash.com.", "https://www.nagad.com.bd", "https://www.rocket.com.bd",
  "https://accounts.google.com/signin", "https://mail.google.com/mail/u/0",
  "https://www.google.com/search?q=free+bonus+otp",
  "https://github.com/AbuSufian777/linkshield-bd",
  "https://www.daraz.com.bd/products/shopping-sale",
  "https://en.wikipedia.org/wiki/Free_will", "https://www.prothomalo.com/bangladesh",
  "https://www.bbc.co.uk/news", "https://sso.uiu.ac.bd/login",
  "https://www.gov.bd", "https://x.com/home", "https://wa.me/8801234567890",
  "https://youtu.be/abc123", "https://t.me/examplechannel",
  "https://www.facebook.com/login", "https://www.youtube.com/watch?v=abc",
  "https://www.microsoft.com/en-us/download", "https://www.apple.com/shop",
  "https://www.amazon.com/gp/cart", "https://www.paypal.com/signin",
  "https://www.grameenphone.com/personal", "https://www.banglalink.net/en",
  "https://www.pathao.com", "https://www.chaldal.com", "https://www.bikroy.com",
  "https://www.linkedin.com/login", "https://zoom.us/join",
  "https://huggingface.co/models", "https://chatgpt.com",
  "https://abusufian777.github.io/linkshield-bd/", // own project: note only
  "https://pineapple.example.com", "https://rocketleague.example.com",
  "https://shopping.example.com/pin", "https://freedom.example.org",
  "https://stackoverflow.example/questions", "https://example.com/about"
];
for (const u of official) {
  const rr = adv.checkUrl(u);
  assert(rr.score < 30, "official/normal should be low risk: " + u + " got " + rr.score);
  assert.strictEqual(rr.reasons.length, rr.reasonsBn.length, "EN/BN parity " + u);
}
// dangerous schemes
for (const u of ["javascript:alert(1)", "data:text/html;base64,PHNjcmlwdD4=",
                 "blob:https://evil.example/x", "file:///etc/passwd",
                 "vbscript:msgbox(1)", "intent://scan#Intent;scheme=zxing;end"]) {
  assert(adv.checkUrl(u).score >= 90, "dangerous scheme high risk: " + u);
}
assert(adv.checkUrl("mailto:test@example.com").score < 30, "mailto is just a note");
assert(adv.checkUrl("tel:+8801234567890").score < 30, "tel is just a note");
// @ / credentials / backslash tricks
assert(adv.checkUrl("https://bkash.com@evil.example/login").score >= 60, "@ trick high");
assert(adv.checkUrl("https://bkash.com\\@evil.example/").score >= 30, "backslash @ trick flagged");
assert(adv.checkUrl("https://%62kash.com/login").score >= 30, "encoded host flagged");
// homograph / invisible / punycode
assert(adv.checkUrl("https://b\u0430kash.example/").score >= 60, "cyrillic homograph high");
assert(adv.checkUrl("https://\u0430pple.com/login").score >= 60, "apple homograph high");
assert(adv.checkUrl("https://bkash\u200b-bonus.example/").score >= 60, "zero-width flagged");
assert(adv.checkUrl("https://xn--bksh-6na.example/login").score >= 30, "punycode flagged");
// IP in every costume
for (const u of ["http://2130706433/login", "http://0x7f000001/login",
                 "http://0177.0.0.1/login", "http://127.1/login",
                 "http://[::1]/login", "http://192.168.1.1/admin",
                 "http://185.22.10.4/login"]) {
  assert(adv.checkUrl(u).score >= 50, "IP form risky: " + u);
}
// brand copying across BD + global brands, incl. combo with bait
for (const u of ["https://bkashbonus.example/claim", "https://bonusbkash.example/",
                 "https://b-kash.example/login", "https://upay-bonus.example/",
                 "https://grameenphone-free-data.xyz/", "https://pathao-job-circular.example/apply",
                 "https://daraz-sale-offer.top/claim", "https://binance-verify.example/login",
                 "https://metamask-wallet.example/", "https://google.zip",
                 "https://bkash.xyz", "https://nagad-bonus.netlify.app/claim",
                 "https://facebook-login.vercel.app/", "https://sites.google.com/view/bkash-bonus"]) {
  assert(adv.checkUrl(u).score >= 45, "brand fake flagged: " + u + " got " + adv.checkUrl(u).score);
}
assert(adv.checkUrl("https://grameenphone-free-data.xyz/").score >= 60, "brand+bait+tld high");
assert(adv.checkUrl("https://evil.example/bkash/login").score >= 45, "brand in path flagged");
assert(adv.checkUrl("https://evil.example/%62%6b%61%73%68/otp").score >= 45, "encoded brand path flagged");
// free hosting alone is a note, with a brand it is high
assert(adv.checkUrl("https://myproject.netlify.app/").score < 30, "plain free hosting low");
assert(adv.checkUrl("https://nagad-bonus.netlify.app/claim").score >= 60, "brand on free hosting high");
// shorteners
for (const u of ["https://bit.ly/3abc", "https://tinyurl.com/xyz", "https://cutt.ly/abc",
                 "https://forms.gle/abc123", "https://rb.gy/xyz"]) {
  assert(adv.checkUrl(u).score >= 30, "shortener caution: " + u);
}
// redirects: external + encoded + script; same-site relative is fine
assert(adv.checkUrl("https://example.com/?next=https://evil.example/phish").score >= 30, "external redirect");
assert(adv.checkUrl("https://example.com/?next=%2F%2Fevil.example").score >= 30, "encoded redirect");
assert(adv.checkUrl("https://example.com/?redirect=javascript:alert(1)").score >= 60, "script redirect high");
assert(adv.checkUrl("https://example.com/login?next=/dashboard").score < 30, "relative next is fine");
// downloads
assert(adv.checkUrl("https://evil.example/file.pdf.exe").score >= 60, "double extension high");
assert(adv.checkUrl("https://evil.example/update.apk").score >= 45, "apk flagged");
assert(adv.checkUrl("https://www.microsoft.com/download/app.exe").score < 30, "official exe is a note");
// random-looking domains vs normal long names
assert(adv.checkUrl("https://xkqzvplmwrt8.example/login").score >= 30, "DGA-like flagged");
assert(adv.checkUrl("https://unitedinternationaluniversity.example/").score < 30, "long real words ok");
// sensitive path/query on unofficial domain
assert(adv.checkUrl("https://secure-verify.example/otp?pin=1234").score >= 45, "otp page flagged");
assert(adv.checkUrl("https://example.com/callback?token=abc123").score >= 20, "token in link noted");
// encoding tricks
assert(adv.checkUrl("https://example.com/%2520bkash").score >= 20, "double encoding noted");
assert(adv.checkUrl("https://example.com/path%2fbkash").score >= 20, "encoded slash noted");

console.log("Strengthened detector tests passed.");

(async () => {
  const h = await adv.sha256Hex("abc");
  assert.strictEqual(h, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  console.log("Advanced tests passed.");
})().catch(e => { console.error(e); process.exit(1); });

// ---- scam message + bulk (new features) ----
const scamSms = "Congratulations! You won 5000 taka bKash bonus. Claim now, today only: bkash-bonus-free.example/claim and enter your PIN to verify.";
let msgR = adv.analyzeMessage(scamSms);
assert(msgR.score >= 60, "scam SMS high risk, got " + msgR.score);
assert.strictEqual(msgR.links.length, 1);
assert(msgR.reasons.join(" ").includes("PIN"));
assert.strictEqual(msgR.reasons.length, msgR.reasonsBn.length, "msg EN/BN parity");
let calm = adv.analyzeMessage("Hi, class is at 8:30 tomorrow in room 307. See you there.");
assert(calm.score < 30, "normal message low risk, got " + calm.score);
assert.strictEqual(calm.links.length, 0);
let banglaScam = adv.analyzeMessage("অভিনন্দন! আপনি বোনাস জিতেছেন, এখনই ক্লিক করুন nagad-bonus.example/claim পিন দিন");
assert(banglaScam.score >= 45, "Bangla scam flagged, got " + banglaScam.score);
assert.strictEqual(adv.analyzeMessage("").ok, false);
// extractUrls: bare domains, dedupe www/https, emails are not links
assert.deepStrictEqual(
  adv.extractUrls("see https://www.bkash.com and www.bkash.com, mail me at a@bkash.com"),
  ["https://www.bkash.com"]);
assert(adv.extractUrls("go to bit.ly/abc123 now").includes("bit.ly/abc123"));
// bulk: counts, riskiest first, cap 20
let bulk = adv.checkBulk("www.bkash.com\nbkash-bonus-free.example/claim\nbit.ly/3abcXYZ");
assert.strictEqual(bulk.items.length, 3);
assert.strictEqual(bulk.high, 1); assert.strictEqual(bulk.warn, 1); assert.strictEqual(bulk.ok, 1);
assert(bulk.items[0].result.score >= bulk.items[2].result.score, "riskiest first");
let many = adv.checkBulk(Array.from({length: 30}, (_, i) => "site" + i + ".example.com").join("\n"));
assert.strictEqual(many.items.length, 20, "bulk capped at 20");
assert(adv.buildBulkReport(bulk, "en").includes("bulk report"));
assert(adv.buildBulkReport(bulk, "bn").includes("বাল্ক"));
assert(adv.buildMessageReport(scamSms, msgR, "en").includes("message report"));
console.log("Message + bulk tests passed.");


// ---- Shield Assistant chatbot ----
assert(adv.chatReply("bkash-bonus-free.example/claim", "en").includes("/100"), "chat checks pasted link");
assert(/do not open/i.test(adv.chatReply("bkash-bonus-free.example/claim", "en")), "chat warns on fake link");
assert(adv.chatReply("www.bkash.com", "en").includes("/100"), "chat checks real link");
assert(/never share/i.test(adv.chatReply("Should I share my OTP?", "en")), "chat OTP answer");
assert(adv.chatReply("OTP দেওয়া যাবে?", "bn").includes("OTP"), "chat Bangla OTP answer");
assert(/bkash\.com/.test(adv.chatReply("fake bkash link?", "en")), "chat bKash answer");
assert(/password/i.test(adv.chatReply("strong password tips", "en")), "chat password answer");
assert(adv.chatReply("hello", "en").length > 10, "chat greeting");
assert(adv.chatReply("asdf qwer", "en").includes("Paste a link"), "chat fallback");
assert(adv.chatReply("", "bn").length > 0, "chat empty Bangla");
console.log("Chatbot tests passed.");

// ---- PWA / all-environment install ----
const fs = require("fs"), path = require("path");
const repoRoot = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, "manifest.webmanifest"), "utf8"));
assert.strictEqual(manifest.display, "standalone");
assert(manifest.icons.some(i => i.sizes === "192x192"), "192 icon");
assert(manifest.icons.some(i => i.sizes === "512x512" && i.purpose === "maskable"), "maskable icon");
for (const f of ["sw.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png",
                 "icons/maskable-512.png", "icons/apple-touch-icon.png"])
  assert(fs.existsSync(path.join(repoRoot, f)), "exists " + f);
const swSrc = fs.readFileSync(path.join(repoRoot, "sw.js"), "utf8");
assert(swSrc.includes("linkshield-bd-v16") && swSrc.includes("index.html"), "sw caches shell");
const htmlSrc = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
assert(htmlSrc.includes('href="manifest.webmanifest"'), "real manifest linked");
assert(!htmlSrc.includes("main.zip"), "no zip download");
assert(htmlSrc.includes('id="installDialog"'), "install help dialog");
const appSrc = fs.readFileSync(path.join(repoRoot, "app.js"), "utf8").replace(/\\x20/g," ").replace(/\\x22/g,'"').replace(/\\x27/g,"'").replace(/\['([A-Za-z_$][\w$]*)'\]/g,".$1").replace(/'/g,'"').replace(/"([A-Za-z_$][\w$]*)":/g,"$1:"); // obfuscated build: normalize escaped spaces/quotes
assert(!htmlSrc.includes('id="installAppBtn"'), "only ONE top download option");
assert.strictEqual((htmlSrc.match(/id="downloadAppBtn"/g) || []).length, 1, "one download button");
assert(htmlSrc.includes("releases/latest/download/LinkShield-BD.apk"), "APK release link");
for (const needle of ["linkshield-apk-downloaded", "LinkShieldBD-Android", "shouldHideDownload",
                      "isAndroidApp", "shouldHideDownload"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "hide-after-download: " + needle);
assert(/serviceWorker/.test(appSrc) && appSrc.includes("sw.js"), "sw registered");
// After install the button must stop offering Install again.
assert(manifest.related_applications.some(a => a.platform === "webapp" &&
  a.url.endsWith("/manifest.webmanifest")), "related_applications for getInstalledRelatedApps");
assert.strictEqual(manifest.prefer_related_applications, false);
for (const needle of ['"(display-mode: standalone)"', "navigator.standalone",
                      '"appinstalled"', "getInstalledRelatedApps",
                      '"linkshield-installed"', "⬇ Download APK", "⬇ APK ডাউনলোড"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "installed-state handling: " + needle);
assert(htmlSrc.includes('id="installReset"'), "stale installed flag can be reset");
assert(htmlSrc.includes(".topbar-download[hidden]"), "download button can hide");
console.log("PWA install tests passed.");

// ---- In-app update mechanism ----
assert.strictEqual(adv.APP_VERSION, "2.3.1", "app version exported");
assert(swSrc.includes('VERSION = "2.3.1"'), "sw version in sync with app");
assert(swSrc.includes('linkshield-bd-v16'), "sw cache bumped");
assert.strictEqual(manifest.version, "2.3.1", "manifest version in sync");
for (const needle of ['"updatefound"', '"controllerchange"', "SKIP_WAITING",
                      "updateViaCache", "swReg.update()", "checkForUpdates",
                      "showUpdateBanner", "hadController",
                      '"online"', '"visibilitychange"',
                      "updateReady", "updateNow", "checkUpdate",
                      "এখন আপডেট করুন", "আপডেট যাচাই করুন"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "update handling: " + needle);
for (const needle of ['id="updateBanner"', 'id="updateNowBtn"', 'id="updateLaterBtn"',
                      'id="checkUpdateBtn"', 'id="appVersion"', 'id="updateStatus"',
                      "LinkShield BD v2.3.1", ".update-banner{"])
  assert(htmlSrc.includes(needle), "update UI: " + needle);
// New worker must wait for the user's tap, not swap code mid-typing:
// skipWaiting only via the SKIP_WAITING message, never on install.
assert(swSrc.includes('event.data.type === "SKIP_WAITING"'), "sw skip-waiting message");
assert(!/addEventListener\("install"[\s\S]*?skipWaiting/.test(
  swSrc.split('addEventListener("activate"')[0]), "no skipWaiting on install");
const readmeSrc = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");
assert(readmeSrc.includes("## Updates") && readmeSrc.includes("আপডেট — নতুন সংস্করণ"),
       "README explains updates in English and Bangla");
console.log("Update mechanism tests passed.");

// ---- Public anonymous totals ----
assert.strictEqual(adv.statsUrl("hit", "opens"),
  "https://abacus.jasoncameron.dev/hit/abusufian777-linkshield-bd-2026/opens");
assert.strictEqual(adv.shouldCountStats({ protocol: "https:" }), true);
assert.strictEqual(adv.shouldCountStats({ protocol: "https:", optedOut: true }), false);
assert.strictEqual(adv.shouldCountStats({ protocol: "https:", doNotTrack: true }), false);
assert.strictEqual(adv.shouldCountStats({ protocol: "https:", globalPrivacyControl: true }), false);
assert.strictEqual(adv.shouldCountStats({ protocol: "file:" }), false);
assert.strictEqual(adv.formatUsageHours(0), "0 min");
assert.strictEqual(adv.formatUsageHours(90), "1.5 h");
assert.strictEqual(adv.formatUsageHours(6000), "100 h");
for (const needle of ['id="statUsers"', 'id="statOpens"', 'id="statHours"',
                      "statsUsers", "মোট ব্যবহারকারী", "statsP"])
  assert(htmlSrc.includes(needle) || appSrc.includes(needle), "stats UI: " + needle);
// v1.8.1: no visible opt-out button or label, privacy note stays:
for (const gone of ['id="statsOptBtn"', "Don’t count me", "আমাকে গুনবেন না",
                    "statsOptOut", "statsOptIn", "opt out below"])
  assert(!htmlSrc.includes(gone) && !appSrc.includes(gone),
         "opt-out button removed: " + gone);
assert(appSrc.includes("No name, account, device ID or fingerprint is sent"),
       "stats privacy note kept");
for (const needle of ["linkshield-stats-optout", "linkshield-counted-user",
                      "globalPrivacyControl", "credentials: \"omit\"",
                      "document.hidden"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "stats privacy: " + needle);
assert(readmeSrc.includes("Public totals"), "README explains public totals");
console.log("Public anonymous totals tests passed.");

// ---- Share button (top + footer, Web Share + copy fallback) ----
assert.strictEqual((htmlSrc.match(/id="shareAppBtnFooter"/g) || []).length, 1, "footer share button");
assert.strictEqual(adv.SITE_URL, "https://abusufian777.github.io/linkshield-bd/");
const shareEn = adv.buildSharePayload("en"), shareBn = adv.buildSharePayload("bn");
assert.strictEqual(shareEn.url, adv.SITE_URL);
assert(shareEn.text.includes("LinkShield BD") && shareBn.text.includes("লিংক যাচাই"));
for (const needle of ["navigator.share", "AbortError", "linkCopied", "shareApp",
                      "শেয়ার করুন", "লিংক কপি হয়েছে", '$("shareAppBtnFooter").onclick'])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "share wiring: " + needle);
assert(readmeSrc.includes("↗ Share"), "README mentions share button");
console.log("Share button tests passed.");

// v1.9 merged ideas
assert.strictEqual(defangUrl("https://bkash.com/x"),"hxxps://bkash[.]com/x");
assert.strictEqual(urlAnatomy("https://a.b.com/p?x=1").host,"a.b.com");
assert.strictEqual(confidenceFor(90,["a","b"]),"high");
assert.ok(checkUrl("https://bkash-bonus-free.xyz/claim").defanged.includes("[.]"));
console.log("v1.9 merged-ideas tests passed");

// ---- v2.0.2: 8-language i18n parity ----
const adv2 = require("../app.js");
assert.deepStrictEqual(adv2.LANG_ORDER, ["en","bn","hi","ar","zh","ja","ru","fr"]);
assert.strictEqual(adv2.LANGS.ar.dir, "rtl");
for (const l of ["hi","ar","zh","ja","ru","fr"]) {
  const keys = Object.keys(adv2.EXTRA_I18N[l]);
  assert.strictEqual(keys.length, 150, l + " UI keys = 150, got " + keys.length);
  assert(keys.every(k => typeof adv2.EXTRA_I18N[l][k] === "string" && adv2.EXTRA_I18N[l][k].length),
         l + " UI strings non-empty");
  // placeholders survive translation
  assert(adv2.EXTRA_I18N[l].entropy.includes("{n}"), l + " entropy placeholder");
  assert(adv2.EXTRA_I18N[l].updateLatest.includes("{v}"), l + " update placeholder");
  assert(adv2.EXTRA_I18N[l].bulkSummary.includes("{n}"), l + " bulk placeholder");
  // detector reasons + level actually localize (not English fallback)
  const fr = adv2.checkUrl("https://bkash-bonus-free.xyz/claim");
  const loc = adv2.localizeReasons(fr, l);
  assert(loc.length === fr.reasons.length, l + " reason count");
  assert(loc.some(x => !fr.reasons.includes(x)), l + " reasons translated");
  assert.notStrictEqual(adv2.localizeLevel("High risk", l), "High risk", l + " level");
  assert(adv2.buildReport("x", fr, l).includes("/100"), l + " report");
  assert(adv2.buildSharePayload(l).text.length > 10, l + " share text");
}
// en/bn parity still intact, selector + RTL + iOS safe-area in page
for (const needle of ['id="langSelect"', 'value="ar"', 'value="fr"',
                      "viewport-fit=cover", "env(safe-area-inset-top)",
                      "apple-mobile-web-app-capable", "apple-touch-icon",
                      "text-rtl", "document.documentElement.dir"])
  assert(htmlSrc.includes(needle) || appSrc.includes(needle), "i18n/iOS: " + needle);
console.log("8-language i18n parity tests passed.");

// ---- v2.0.2: Telegram bot link intelligence ----
let tg = checkUrl("https://t.me/BotFather");
assert(tg.score < 30 && tg.reasons.join(" ").includes("Known official Telegram bot"),
       "BotFather official, low risk: " + tg.score);
tg = checkUrl("https://telegram.me/BotFather");
assert(tg.score < 30, "telegram.me official: " + tg.score);
tg = checkUrl("https://t.me/somehelperbot");
assert(tg.score < 30, "legit-looking bot not flagged for bot name: " + tg.score);
assert(tg.reasons.join(" ").includes("cannot be verified offline") &&
       tg.reasons.join(" ").includes("verified badge"),
       "bot owner/verified-badge explanation present");
tg = checkUrl("https://t.me/verify_otp_bot?start=send_otp_password");
assert(tg.score >= 60, "bot asking OTP/password high risk: " + tg.score);
tg = checkUrl("https://t.me/crypto_helper_bot?start=seed_phrase");
assert(tg.score >= 60, "bot asking seed phrase high risk: " + tg.score);
tg = checkUrl("https://telegram-login-verify.xyz/bot");
assert(tg.score >= 60 && tg.reasons.join(" ").includes("Fake Telegram domain"),
       "fake telegram domain high risk: " + tg.score);
tg = checkUrl("https://t-me-login.example/claim");
assert(tg.reasons.join(" ").includes("Fake Telegram domain"), "t-me fake called out");
assert(adv2.analyzeMessage("Telegram bot: send your seed phrase to verify").score >= 40,
       "seed-phrase message flagged");
assert(adv2.chatReply("is this telegram bot safe?", "en").includes("t.me"),
       "chat explains telegram");
console.log("Telegram bot intelligence tests passed.");

// ---- v2.0.2: QR choose-file feedback ----
for (const needle of ["qrChooseBtn", "qrPreview", "qrFileName", 'accept="image/*'])
  assert(htmlSrc.includes(needle), "qr picker html: " + needle);
for (const needle of ['$("qrInput").click()', '.target.value', "qrSelected", "qrReading", "qrUnsupported", "createObjectURL"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "qr picker js: " + needle);
console.log("QR choose-file tests passed.");

// ---- v2.0.2: Arabic text RTL only, layout serial order unflipped; English default ----
assert(appSrc.replace(/\s+/g,'').includes('document.documentElement.dir="ltr"'), "layout always LTR");
assert(!appSrc.includes("document.documentElement.dir = LANGS[lang].dir"), "html dir never flips");
assert(appSrc.replace(/\s+/g,'').includes('classList.toggle("text-rtl"'), "arabic text-rtl class");
assert(htmlSrc.includes("body.text-rtl{direction:ltr}"), "layout direction ltr in css");
assert(htmlSrc.includes("unicode-bidi:plaintext"), "arabic text rtl plaintext");
assert(!htmlSrc.includes('[dir="rtl"]'), "no whole-layout rtl css");
assert(appSrc.replace(/\s+/g,'').includes('store.get("linkshield-lang","en")'), "english default, saved choice wins");
assert(!appSrc.includes("navigator.language"), "browser language not auto-detected");
const popupSrc = fs.readFileSync(path.join(repoRoot, "extension/popup.js"), "utf8").replace(/\s+/g,"").replace(/'/g,'"').replace(/\["([A-Za-z_$][\w$]*)"\]/g,".$1");
assert(fs.readFileSync(path.join(repoRoot,"extension/popup.css"),"utf8").includes("body.text-rtl{direction:ltr}"), "extension popup text-only rtl"); // popup.js is obfuscated
console.log("v2.0.2 arabic text-rtl + english default tests passed.");

// ---- v2.3.1: direct camera QR scan + preview/status + top bar serial ----
for (const needle of ["qrCameraBtn", "qrVideo", "qrCameraClose", "playsinline",
                      'data-i18n="qrCamera"', 'data-i18n="qrCameraClose"'])
  assert(htmlSrc.includes(needle), "camera html: " + needle);
for (const needle of ["navigator.mediaDevices.getUserMedia",
                      'facingMode:', "audio:",
                      "qrDetector.detect", "getTracks()",
                      "qrCameraDenied", "qrCameraNoCamera", "qrCameraUnsupported",
                      "qrCameraScanning", "qrCameraFound", "NotAllowedError",
                      "showQrPreview", ".style.display",
                      "FileReader", "readAsDataURL", "qrNone"])
  assert(appSrc.replace(/\s+/g,'').includes(needle.replace(/^"|"$/g,'').replace(/\s+/g,'')), "camera/preview js: " + needle);
// camera strings exist in all 8 languages (en/bn inline + 6 extra = 150 keys)
for (const l of ["hi","ar","zh","ja","ru","fr"])
  for (const k of ["qrCamera","qrCameraClose","qrCameraStarting","qrCameraScanning",
                   "qrCameraDenied","qrCameraNoCamera","qrCameraUnsupported","qrCameraFound"])
    assert(adv2.EXTRA_I18N[l][k], l + " camera string " + k);
// top bar: one neat serial row, same height, clean responsive wrap
for (const needle of [".topbar-actions>*{height:40px;min-height:40px;margin:0!important",
                      "justify-content:flex-end", ".topbar-actions>*{height:38px;min-height:38px}",
                      "#langSelect{width:auto;flex:0 0 auto;height:40px",
                      "#themeBtn{width:auto;flex:0 0 auto;height:40px"])
  assert(htmlSrc.includes(needle), "topbar serial: " + needle);
const order = ["downloadAppBtn","themeBtn","langSelect"]
  .map(id => htmlSrc.indexOf('id="' + id + '"'));
assert(order.every((v,i) => v > 0 && (i === 0 || v > order[i-1])),
       "topbar order Download > Calm > language");
// Android WebView camera permission + file chooser
const amSrc = fs.readFileSync(path.join(repoRoot, "android/app/src/main/AndroidManifest.xml"), "utf8");
const javaSrc = fs.readFileSync(path.join(repoRoot,
  "android/app/src/main/java/com/abusufian/linkshield/MainActivity.java"), "utf8");
assert(amSrc.includes("android.permission.CAMERA"), "android CAMERA permission");
assert(amSrc.includes('android.hardware.camera" android:required="false"'),
       "camera feature optional");
for (const needle of ["onPermissionRequest", "RESOURCE_VIDEO_CAPTURE",
                      "requestPermissions", "onRequestPermissionsResult",
                      "onShowFileChooser", "LinkShieldBD-Android/2.3.1"])
  assert(javaSrc.includes(needle), "android webview: " + needle);
const extManifest = JSON.parse(fs.readFileSync(
  path.join(repoRoot, "extension/manifest.json"), "utf8"));
assert.strictEqual(extManifest.version, "2.3.1", "extension version in sync");
console.log("v2.3.1 camera QR + preview + topbar tests passed.");

// QR genuine/scam verdict wording + camera destination check
assert(appSrc.includes("Is this QR genuine or a scam?"), "clear QR heading");
assert(appSrc.includes("Open camera & scan QR"), "clear camera QR button");
assert(appSrc.includes("finishQr("), "uploaded QR gets verdict");
assert(appSrc.includes("finishQr("), "camera QR gets verdict");
assert(appSrc.includes("qrBad") && appSrc.includes("qrText"), "QR scam/non-link verdicts");
console.log("QR genuine/scam verdict tests passed.");

// Android camera permission sheet comes up in-app, settings only if permanently blocked
assert(appSrc.includes("LinkShieldAndroid") && appSrc.includes("requestCameraPermission"), "native camera permission bridge used");
assert(appSrc.includes("qrSettingsBtn"), "settings fallback button wired");
const mainJava=require("fs").readFileSync(__dirname+"/../android/app/src/main/java/com/abusufian/linkshield/MainActivity.java","utf8");
assert(mainJava.includes("requestPermissions") && mainJava.includes("ACTION_APPLICATION_DETAILS_SETTINGS"), "Android permission sheet + app settings intent");
console.log("Android camera permission tests passed.");

// Update notifications: native checker + job + boot + permission, camera stays the only other runtime permission
const manifestXml=require("fs").readFileSync(__dirname+"/../android/app/src/main/AndroidManifest.xml","utf8");
assert(manifestXml.includes("POST_NOTIFICATIONS") && manifestXml.includes("RECEIVE_BOOT_COMPLETED"), "notification + boot permissions");
assert(manifestXml.includes("UpdateJobService") && manifestXml.includes("BootReceiver"), "update job + boot receiver declared");
assert(!/ACCESS_FINE_LOCATION|RECORD_AUDIO|READ_CONTACTS|READ_EXTERNAL_STORAGE/.test(manifestXml), "no unneeded sensitive permissions");
const updateJava=require("fs").readFileSync(__dirname+"/../android/app/src/main/java/com/abusufian/linkshield/UpdateChecker.java","utf8");
assert(updateJava.includes("setPeriodic") && updateJava.includes("notifiedVersion"), "periodic check, one notification per version");
assert(appSrc.includes("notifyBtn") && appSrc.includes("requestNotificationPermission"), "in-app notification opt-in");
console.log("Update notification tests passed.");

// QR upload picker: native label opens gallery/files; Android chooser intent explicit
const indexHtml=require("fs").readFileSync(__dirname+"/../index.html","utf8");
assert(indexHtml.includes('<label id="qrChooseBtn"') && indexHtml.includes('for="qrInput"'), "native label upload picker");
const mainJava2=require("fs").readFileSync(__dirname+"/../android/app/src/main/java/com/abusufian/linkshield/MainActivity.java","utf8");
assert(mainJava2.includes("ACTION_GET_CONTENT") && mainJava2.includes("createChooser"), "Android gallery chooser");
console.log("QR upload picker tests passed.");

// Notification button: confirmation alert + permanently-denied settings route + old APK message
assert(updateJava.includes("notifyEnabled"), "confirmation notification on enable");
assert(mainJava2.includes("notifyNotificationPermission") && mainJava2.includes("REQ_NOTIFICATIONS"), "notification result callback");
assert(appSrc.includes("notifyUpdateApp"), "old APK update message");
console.log("Notification button fix tests passed.");

// QR fallback: bundled jsQR so Android WebView without BarcodeDetector still scans
assert(appSrc.includes("decodeQrWithJsQr"), "jsQR fallback wired");
assert(!appSrc.includes('!("BarcodeDetector" in window)) {\n      $("qrResult")'), "permission not blocked by missing BarcodeDetector");
const fs2=require("fs");
assert(fs2.existsSync(__dirname+"/../qr-decoder.js") && fs2.existsSync(__dirname+"/../LICENSE-jsQR.txt"), "bundled decoder + license");
const vm=require("vm"); const sandbox={}; vm.createContext(sandbox);
vm.runInContext(fs2.readFileSync(__dirname+"/../qr-decoder.js","utf8"), sandbox);
assert.strictEqual(typeof sandbox.jsQR, "function", "jsQR global loads");
assert.strictEqual(sandbox.jsQR(new Uint8ClampedArray(4*10*10).fill(255),10,10), null, "blank image decodes to null");
console.log("QR fallback decoder tests passed.");
