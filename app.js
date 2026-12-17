// LinkShield BD - safety toolkit for students in Bangladesh.
// Everything runs in the browser. Nothing is sent to a server.
// History and language choice stay in localStorage on this device only.

const TRUSTED = [
  "bkash.com", "nagad.com.bd", "rocket.com.bd", "uiu.ac.bd",
  "google.com", "github.com", "facebook.com", "youtube.com",
  "gov.bd", "edu.bd", "ac.bd"
];
const BRANDS = ["bkash", "nagad", "rocket", "facebook", "google", "youtube", "whatsapp", "telegram"];
const BAIT_WORDS = [
  "free", "bonus", "prize", "winner", "gift", "offer", "cashback",
  "verify", "login", "secure", "update", "account", "bkash", "nagad",
  "rocket", "scholarship", "stipend", "job", "lottery", "otp", "pin"
];
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "rb.gy", "is.gd", "shorturl.at", "rebrand.ly"];
const RISKY_TLDS = ["xyz", "top", "click", "loan", "win", "buzz", "icu", "rest", "quest", "sbs", "cfd"];
const RISKY_FILES = [".apk", ".exe", ".msi", ".scr", ".bat", ".jar", ".dmg", ".zip", ".rar"];

// Small edit-distance check, so "bkahs" / "gogle" style typos get caught.
function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      // swapped neighbours ("bkahs") count as one typo, not two
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[a.length][b.length];
}
// Look-alike spelling: 0 for o, 1 for l, rn for m, vv for w, etc.
function deLookAlike(s) {
  return s.replace(/0/g, "o").replace(/1/g, "l").replace(/3/g, "e")
    .replace(/5/g, "s").replace(/rn/g, "m").replace(/vv/g, "w").replace(/@/g, "a");
}

function checkUrl(raw) {
  const found = []; // {en, bn}
  const add = (en, bn) => found.push({ en, bn });
  let score = 0;
  let url;
  const input = String(raw || "").trim();
  try {
    if (!input || /\s/.test(input)) throw new Error("bad");
    url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
    if (!url.hostname.includes(".")) throw new Error("bad");
  } catch (e) {
    const reasons = ["This does not look like a valid link."];
    return { ok: false, score: 100, level: "Invalid", levelBn: "ভুল লিংক",
      reasons, reasonsBn: ["এটি সঠিক লিংক মনে হচ্ছে না।"], host: "" };
  }

  const host = url.hostname.toLowerCase();
  const full = (host + url.pathname + url.search).toLowerCase();
  const trusted = TRUSTED.some(d => host === d || host.endsWith("." + d));
  const labels = host.split(".");

  if (url.protocol !== "https:") { score += 20; add("No HTTPS. The connection is not encrypted.", "HTTPS নেই। সংযোগটি এনক্রিপ্ট করা নয়।"); }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) { score += 35; add("The link uses a raw IP address instead of a domain name.", "ডোমেইনের বদলে সরাসরি IP ঠিকানা ব্যবহার করা হয়েছে।"); }
  if (host.includes("xn--")) { score += 30; add("Punycode domain (xn--) - often used to fake real brand names.", "Punycode ডোমেইন (xn--) — আসল ব্র্যান্ডের নাম নকল করতে ব্যবহৃত হয়।"); }
  if ((host.match(/-/g) || []).length >= 3) { score += 15; add("Many hyphens in the domain, a common fake-site trick.", "ডোমেইনে অনেক হাইফেন — ভুয়া সাইটের পরিচিত কৌশল।"); }
  if (labels.length >= 5) { score += 15; add("Too many subdomains. Real sites rarely need this many.", "অতিরিক্ত সাবডোমেইন। আসল সাইটে এত লাগে না।"); }
  if (SHORTENERS.includes(host)) { score += 25; add("Shortened link - you cannot see where it really goes.", "ছোট করা লিংক — আসলে কোথায় যাবে দেখা যাচ্ছে না।"); }
  if (url.username || url.password) { score += 30; add("The link hides the real site after an @ sign.", "@ চিহ্নের পরে আসল সাইট লুকানো হয়েছে।"); }
  if (url.port && !["80", "443"].includes(url.port)) { score += 15; add("Unusual port (" + url.port + "). Real login pages almost never use one.", "অস্বাভাবিক পোর্ট (" + url.port + ")। আসল লগইন পেজে এমন থাকে না।"); }
  if (input.length > 90) { score += 10; add("Very long link, which can hide the real destination.", "খুব লম্বা লিংক — আসল গন্তব্য লুকাতে পারে।"); }
  if (RISKY_TLDS.includes(labels[labels.length - 1]) && !trusted) {
    score += 15; add("Cheap throwaway domain ending (." + labels[labels.length - 1] + "), common for scam sites.", "সস্তা একবার-ব্যবহারের ডোমেইন (." + labels[labels.length - 1] + ") — প্রতারণার সাইটে বেশি দেখা যায়।");
  }
  const riskyFile = RISKY_FILES.find(f => url.pathname.toLowerCase().endsWith(f));
  if (riskyFile) { score += 35; add("This link downloads a " + riskyFile + " file. Never install apps from a chat link.", "এই লিংক " + riskyFile + " ফাইল ডাউনলোড করে। চ্যাটের লিংক থেকে কখনো অ্যাপ ইনস্টল করবেন না।"); }
  if (/[?&](redirect|url|next|return|goto)=https?/i.test(url.search)) {
    score += 15; add("The link redirects through another address, hiding the final page.", "লিংকটি অন্য ঠিকানা ঘুরে যায় — শেষ পেজ লুকানো।");
  }
  // brand.trusted-looking name parked as a subdomain of someone else:
  // bkash.com.evil.example -> the real domain is evil.example
  for (const d of TRUSTED) {
    if (host.startsWith(d + ".") || host.includes("." + d + ".")) {
      if (!trusted) { score += 40; add("'" + d + "' is only a subdomain here. The real domain is " + labels.slice(-2).join(".") + ".", "'" + d + "' এখানে শুধু সাবডোমেইন। আসল ডোমেইন " + labels.slice(-2).join(".") + "।"); }
      break;
    }
  }
  const bait = BAIT_WORDS.filter(w => full.includes(w));
  if (bait.length && !trusted) {
    score += Math.min(30, bait.length * 10);
    add("Uses bait words (" + bait.join(", ") + ") but is not the official domain.",
        "লোভনীয় শব্দ (" + bait.join(", ") + ") ব্যবহার করেছে, কিন্তু এটি অফিসিয়াল ডোমেইন নয়।");
  }
  for (const brand of BRANDS) {
    if (host.includes(brand) && !trusted) {
      score += 35;
      add("The domain copies the name '" + brand + "' but is not the real site.",
          "ডোমেইনটি '" + brand + "' নাম নকল করেছে, কিন্তু এটি আসল সাইট নয়।");
      break;
    }
  }
  if (!trusted) {
    const core = deLookAlike(labels.slice(0, -1).join("").replace(/-/g, ""));
    for (const brand of BRANDS) {
      if ((core.includes(brand) || editDistance(core, brand) <= 1) && core.length >= 4) {
        // plain brand-in-domain already reported above; this is the sneaky spelling
        if (!host.includes(brand)) {
          score += 35;
          add("The domain is a look-alike spelling of '" + brand + "'. Read it letter by letter.",
              "ডোমেইনটি '" + brand + "'-এর মতো দেখতে বানান। অক্ষর ধরে ধরে পড়ুন।");
        }
        break;
      }
    }
  }
  if (trusted) { score = Math.max(0, score - 40); add("This matches a known official domain.", "এটি পরিচিত অফিসিয়াল ডোমেইনের সঙ্গে মিলেছে।"); }
  if (!found.length) add("No obvious red flags found. Still check the sender before you tap.",
                         "স্পষ্ট কোনো বিপদচিহ্ন পাওয়া যায়নি। তবু ট্যাপ করার আগে প্রেরক যাচাই করুন।");

  score = Math.max(0, Math.min(100, score));
  const level = score >= 60 ? "High risk" : score >= 30 ? "Be careful" : "Looks okay";
  const levelBn = score >= 60 ? "বেশি ঝুঁকি" : score >= 30 ? "সাবধান" : "ঠিক আছে মনে হচ্ছে";
  return { ok: true, host, score, level, levelBn,
    reasons: found.map(r => r.en), reasonsBn: found.map(r => r.bn) };
}

function entropyBits(pw) {
  if (!pw) return 0;
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  return Math.round(pw.length * Math.log2(pool || 1));
}

function checkPassword(pw) {
  const found = [];
  const add = (en, bn) => found.push({ en, bn });
  let score = 0;
  if (!pw) return { score: 0, level: "Empty", levelBn: "খালি", entropy: 0,
    tips: ["Type a password to check it. It never leaves your device."],
    tipsBn: ["পরীক্ষা করতে পাসওয়ার্ড লিখুন। এটি আপনার ডিভাইস ছেড়ে যায় না।"] };

  if (pw.length >= 8) score += 20; else add("Use at least 12 characters.", "অন্তত ১২ অক্ষর ব্যবহার করুন।");
  if (pw.length >= 12) score += 20;
  if (pw.length >= 16) score += 10;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 15; else add("Mix small and capital letters.", "ছোট ও বড় হাতের অক্ষর মেশান।");
  if (/\d/.test(pw)) score += 15; else add("Add numbers.", "সংখ্যা যোগ করুন।");
  if (/[^A-Za-z0-9]/.test(pw)) score += 20; else add("Add a symbol like ! @ # $.", "! @ # $ এর মতো চিহ্ন যোগ করুন।");

  const weak = ["123456", "password", "qwerty", "111111", "bangladesh", "dhaka", "bkash", "student", "iloveyou", "admin"];
  if (weak.some(w => pw.toLowerCase().includes(w))) {
    score = Math.min(score, 25);
    add("Contains a very common word. Attackers try these first.", "খুব পরিচিত শব্দ আছে। আক্রমণকারীরা এগুলোই আগে চেষ্টা করে।");
  }
  if (/(.)\1\1/.test(pw)) { score -= 10; add("Avoid repeating the same character many times.", "একই অক্ষর বারবার ব্যবহার করবেন না।"); }
  if (/^(19|20)\d{2}$/.test(pw) || /(19|20)\d{2}/.test(pw)) {
    add("A year in the password is easy to guess. Remove it if it is your birth year.",
        "পাসওয়ার্ডে সাল থাকলে অনুমান সহজ। জন্মসাল হলে বাদ দিন।");
  }

  score = Math.max(0, Math.min(100, score));
  const level = score >= 80 ? "Strong" : score >= 55 ? "Okay" : score >= 30 ? "Weak" : "Very weak";
  const levelBn = score >= 80 ? "শক্তিশালী" : score >= 55 ? "মোটামুটি" : score >= 30 ? "দুর্বল" : "খুব দুর্বল";
  if (!found.length) add("Good password. Use a different one for every account and turn on 2-step verification.",
                         "ভালো পাসওয়ার্ড। প্রতিটি অ্যাকাউন্টে আলাদা পাসওয়ার্ড ও 2-step verification চালু রাখুন।");
  return { score, level, levelBn, entropy: entropyBits(pw),
    tips: found.map(t => t.en), tipsBn: found.map(t => t.bn) };
}

function makePassword(length) {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%*?";
  const arr = new Uint32Array(length);
  (globalThis.crypto || require("crypto").webcrypto).getRandomValues(arr);
  return Array.from(arr, n => chars[n % chars.length]).join("");
}

// encode / decode helpers (encoding is NOT encryption)
const codecs = {
  base64Encode: s => btoa(unescape(encodeURIComponent(s))),
  base64Decode: s => decodeURIComponent(escape(atob(s.trim()))),
  hexEncode: s => Array.from(new TextEncoder().encode(s), b => b.toString(16).padStart(2, "0")).join(""),
  hexDecode: s => {
    const t = s.trim().replace(/\s+/g, "");
    if (!/^[0-9a-fA-F]+$/.test(t) || t.length % 2) throw new Error("bad hex");
    return new TextDecoder().decode(new Uint8Array(t.match(/.{1,2}/g).map(h => parseInt(h, 16))));
  },
  urlEncode: s => encodeURIComponent(s),
  urlDecode: s => decodeURIComponent(s.trim()),
  rot13: s => s.replace(/[a-z]/gi, c => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
  }),
  // Read a JWT payload. This does NOT verify the signature.
  jwtDecode: s => {
    const parts = s.trim().split(".");
    if (parts.length !== 3) throw new Error("not a JWT");
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64 + "=".repeat((4 - b64.length % 4) % 4))));
    return JSON.stringify(JSON.parse(json), null, 2) +
      "\n\n(Note: payload only. The signature was NOT verified.)";
  }
};

async function sha256Hex(s) {
  const buf = await (globalThis.crypto || require("crypto").webcrypto)
    .subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
}

function guessEncoding(s) {
  s = s.trim();
  if (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(s)) return "Looks like a JWT. Use JWT decode to read its payload.";
  if (/^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0 && s.length >= 6) return "Looks like hex.";
  if (/^[A-Za-z0-9+/=]+$/.test(s) && s.length % 4 === 0 && s.length >= 8) return "Looks like Base64.";
  if (s.includes("%")) return "Looks URL-encoded.";
  return "No clear pattern. Try ROT13 if it looks like shifted English.";
}

// Plain-text report a student can paste into a family group chat.
function buildReport(input, r, lang) {
  const bn = lang === "bn";
  const lines = bn
    ? ["🛡️ LinkShield BD রিপোর্ট", "লিংক: " + input,
       "ফলাফল: " + r.levelBn + " — ঝুঁকি " + r.score + "/100",
       ...r.reasonsBn.map(x => "• " + x),
       "PIN বা OTP কাউকে দেবেন না।"]
    : ["🛡️ LinkShield BD report", "Link: " + input,
       "Result: " + r.level + " - risk " + r.score + "/100",
       ...r.reasons.map(x => "• " + x),
       "Never share your PIN or OTP."];
  return lines.join("\n");
}

// History: newest first, no duplicates, capped. Pure so it can be tested.
function addHistory(list, item, cap) {
  const rest = (list || []).filter(x => x.url !== item.url);
  return [item, ...rest].slice(0, cap || 20);
}

// ---- browser UI (skipped when running tests in Node) ----
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  const I18N = {
    en: { langBtn: "বাংলা", tagline: "Safety toolkit", heroKicker: "Phishing · Passwords · Encoding · QR",
      heroA: "Check a link", heroB: "before", heroC: "you tap.",
      lede: "Made for students who keep getting “free bonus” and “scholarship” links on Messenger and WhatsApp. Paste the link here first — ten seconds can save your account.",
      pill1: "5 tools · 1 page", pill2: "Fake bKash / Nagad detector", pill3: "Bangla + English", pill4: "Works offline",
      note: "▸ Everything runs on your device. No data is sent anywhere.",
      t1tag: "Phishing checker", t1h: "Is this link safe?",
      t1p: "Paste a suspicious link, try a scam example, or scan a QR code image. We look for fake brands, look-alike spellings, shortened links, app downloads and other scam tricks.",
      urlPh: "e.g. bkash-bonus-free.example/claim", check: "Check link →",
      examples: "Try a scam example:", ex1: "Fake bKash bonus", ex2: "Fake scholarship", ex3: "Shortened link", ex4: "Real bKash",
      qr: "Check a QR code image", qrNote: "Upload or paste a QR screenshot. The link inside is checked before you open it. (Chrome / Edge)",
      copyReport: "Copy report", shareReport: "Share report", copied: "Copied ✓",
      history: "Recent checks (only on this device)", clearHistory: "Clear history", noHistory: "Nothing checked yet.",
      t2tag: "Password lab", t2h: "Password strength",
      t2p: "Type a password to test it. It never leaves your device.",
      pwPh: "Type a password", show: "Show", hide: "Hide",
      gen: "Generate a strong password", copy: "Copy", length: "Length",
      t3tag: "Decode toolkit", t3h: "Encode / decode",
      t3p: "Base64, hex, URL, ROT13, JWT and SHA-256. Remember: encoding is not encryption. Anyone can decode it.",
      codecPh: "Paste text here", run: "Run →", copyResult: "Copy result",
      codecError: "Could not decode that. Check the input and try again.",
      t4tag: "Stay safe", t4h: "Quick safety rules",
      r1: "Real bKash / Nagad never ask for your PIN or OTP by link or call.",
      r2: "Check the domain letter by letter before logging in.",
      r3: "Turn on 2-step verification for Gmail and Facebook.",
      r4: "Use a different password for every account.",
      footerA: "Built by Abu Sufian · CSE, United International University, Dhaka",
      footerB: "Open source · MIT license", risk: "risk score", entropy: "about {n} bits of entropy",
      qrNone: "No QR code found in that image.", qrUnsupported: "This browser cannot read QR images. Try Chrome on Android.",
      skip: "Skip to the link checker" },
    bn: { langBtn: "English", tagline: "নিরাপত্তা টুলকিট", heroKicker: "ফিশিং · পাসওয়ার্ড · এনকোডিং · QR",
      heroA: "লিংক যাচাই করুন", heroB: "ট্যাপ করার", heroC: "আগেই।",
      lede: "Messenger আর WhatsApp-এ যারা বারবার “ফ্রি বোনাস” আর “স্কলারশিপ” লিংক পান, তাদের জন্য। আগে লিংকটি এখানে বসান — দশ সেকেন্ডেই অ্যাকাউন্ট বাঁচতে পারে।",
      pill1: "৫টি টুল · ১ পেজ", pill2: "ভুয়া bKash / Nagad শনাক্তকারী", pill3: "বাংলা + English", pill4: "অফলাইনে চলে",
      note: "▸ সবকিছু আপনার ডিভাইসেই চলে। কোনো তথ্য কোথাও পাঠানো হয় না।",
      t1tag: "ফিশিং যাচাই", t1h: "এই লিংক কি নিরাপদ?",
      t1p: "সন্দেহজনক লিংক বসান, প্রতারণার উদাহরণ দেখুন, অথবা QR কোডের ছবি যাচাই করুন। ভুয়া ব্র্যান্ড, নকল বানান, ছোট লিংক, অ্যাপ ডাউনলোডসহ নানা কৌশল খোঁজা হয়।",
      urlPh: "যেমন bkash-bonus-free.example/claim", check: "লিংক যাচাই →",
      examples: "প্রতারণার উদাহরণ দেখুন:", ex1: "ভুয়া bKash বোনাস", ex2: "ভুয়া স্কলারশিপ", ex3: "ছোট করা লিংক", ex4: "আসল bKash",
      qr: "QR কোডের ছবি যাচাই", qrNote: "QR স্ক্রিনশট আপলোড বা পেস্ট করুন। ভেতরের লিংক খোলার আগেই যাচাই হবে। (Chrome / Edge)",
      copyReport: "রিপোর্ট কপি", shareReport: "রিপোর্ট শেয়ার", copied: "কপি হয়েছে ✓",
      history: "সাম্প্রতিক যাচাই (শুধু এই ডিভাইসে)", clearHistory: "ইতিহাস মুছুন", noHistory: "এখনো কিছু যাচাই করা হয়নি।",
      t2tag: "পাসওয়ার্ড ল্যাব", t2h: "পাসওয়ার্ডের শক্তি",
      t2p: "পরীক্ষা করতে পাসওয়ার্ড লিখুন। এটি আপনার ডিভাইস ছেড়ে যায় না।",
      pwPh: "পাসওয়ার্ড লিখুন", show: "দেখান", hide: "লুকান",
      gen: "শক্তিশালী পাসওয়ার্ড বানান", copy: "কপি", length: "দৈর্ঘ্য",
      t3tag: "ডিকোড টুলকিট", t3h: "এনকোড / ডিকোড",
      t3p: "Base64, hex, URL, ROT13, JWT ও SHA-256। মনে রাখুন: এনকোডিং মানে এনক্রিপশন নয়। যে কেউ ডিকোড করতে পারে।",
      codecPh: "এখানে লেখা বসান", run: "চালান →", copyResult: "ফলাফল কপি",
      codecError: "ডিকোড করা যায়নি। ইনপুট যাচাই করে আবার চেষ্টা করুন।",
      t4tag: "নিরাপদ থাকুন", t4h: "দ্রুত নিরাপত্তা নিয়ম",
      r1: "আসল bKash / Nagad কখনো লিংক বা কলে PIN বা OTP চায় না।",
      r2: "লগইনের আগে ডোমেইন অক্ষর ধরে ধরে যাচাই করুন।",
      r3: "Gmail ও Facebook-এ 2-step verification চালু করুন।",
      r4: "প্রতিটি অ্যাকাউন্টে আলাদা পাসওয়ার্ড ব্যবহার করুন।",
      footerA: "তৈরি করেছেন Abu Sufian · CSE, United International University, Dhaka",
      footerB: "ওপেন সোর্স · MIT লাইসেন্স", risk: "ঝুঁকির স্কোর", entropy: "প্রায় {n} বিট এনট্রপি",
      qrNone: "ওই ছবিতে QR কোড পাওয়া যায়নি।", qrUnsupported: "এই ব্রাউজার QR ছবি পড়তে পারে না। Android-এ Chrome ব্যবহার করুন।",
      skip: "লিংক যাচাইয়ে যান" }
  };

  let lang = store.get("linkshield-lang", "en") === "bn" ? "bn" : "en";
  let lastCheck = null; // {input, result}
  const t = k => (I18N[lang][k] || I18N.en[k] || k);

  function applyLang() {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $("langBtn").textContent = t("langBtn");
    $("langBtn").setAttribute("aria-pressed", lang === "bn" ? "true" : "false");
    $("pwToggle").textContent = $("pwInput").type === "password" ? t("show") : t("hide");
    if (lastCheck) renderResult(lastCheck.input, lastCheck.result);
    renderHistory();
  }
  $("langBtn").onclick = () => { lang = lang === "bn" ? "en" : "bn"; store.set("linkshield-lang", lang); applyLang(); };

  function renderResult(input, r) {
    const bn = lang === "bn";
    const cls = r.score >= 60 ? "bad" : r.score >= 30 ? "warn" : "good";
    $("urlResult").innerHTML =
      `<p class="verdict ${cls}"><b>${esc(bn ? r.levelBn : r.level)}</b> - ${esc(t("risk"))} ${r.score}/100</p>` +
      `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.score}" aria-label="${esc(t("risk"))}">` +
      `<div class="riskfill ${cls}" style="width:${r.score}%"></div></div>` +
      "<ul>" + (bn ? r.reasonsBn : r.reasons).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
    $("reportRow").hidden = false;
  }

  function renderHistory() {
    const list = store.get("linkshield-history", []);
    $("historyList").innerHTML = list.length
      ? list.map((h, i) =>
          `<li><button type="button" class="hist" data-i="${i}">` +
          `<span class="histScore ${h.score >= 60 ? "bad" : h.score >= 30 ? "warn" : "good"}">${h.score}</span>` +
          `<span class="histUrl">${esc(h.url)}</span></button></li>`).join("")
      : `<li class="note">${esc(t("noHistory"))}</li>`;
    document.querySelectorAll(".hist").forEach(btn => {
      btn.onclick = () => {
        const h = store.get("linkshield-history", [])[Number(btn.dataset.i)];
        if (h) { $("urlInput").value = h.url; runCheck(); }
      };
    });
  }

  function runCheck() {
    const input = $("urlInput").value.trim();
    if (!input) { $("urlInput").focus(); return; }
    const r = checkUrl(input);
    lastCheck = { input, result: r };
    renderResult(input, r);
    store.set("linkshield-history",
      addHistory(store.get("linkshield-history", []),
        { url: input, score: r.score, at: Date.now() }, 20));
    renderHistory();
  }
  $("urlBtn").onclick = runCheck;
  $("urlInput").addEventListener("keydown", e => { if (e.key === "Enter") runCheck(); });
  document.querySelectorAll("[data-example]").forEach(btn => {
    btn.onclick = () => { $("urlInput").value = btn.dataset.example; runCheck(); };
  });
  $("clearHistory").onclick = () => { store.set("linkshield-history", []); renderHistory(); };

  async function copyText(text, btn) {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    if (btn) { const old = btn.textContent; btn.textContent = t("copied");
      setTimeout(() => { btn.textContent = old; }, 1600); }
  }
  $("copyReportBtn").onclick = e => lastCheck &&
    copyText(buildReport(lastCheck.input, lastCheck.result, lang), e.currentTarget);
  $("shareReportBtn").onclick = async e => {
    if (!lastCheck) return;
    const text = buildReport(lastCheck.input, lastCheck.result, lang);
    if (navigator.share) { try { await navigator.share({ title: "LinkShield BD", text }); } catch (err) {} }
    else copyText(text, e.currentTarget);
  };

  // QR image check: native BarcodeDetector, no library, nothing uploaded.
  async function checkQrImage(file) {
    if (!("BarcodeDetector" in window)) { $("qrResult").textContent = t("qrUnsupported"); return; }
    try {
      const bmp = await createImageBitmap(file);
      const codes = await new BarcodeDetector({ formats: ["qr_code"] }).detect(bmp);
      if (!codes.length) { $("qrResult").textContent = t("qrNone"); return; }
      $("qrResult").textContent = "";
      $("urlInput").value = codes[0].rawValue;
      runCheck();
      $("urlInput").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) { $("qrResult").textContent = t("qrNone"); }
  }
  $("qrInput").addEventListener("change", e => e.target.files[0] && checkQrImage(e.target.files[0]));
  document.addEventListener("paste", e => {
    const f = [...(e.clipboardData || {}).files || []].find(x => x.type.startsWith("image/"));
    if (f) checkQrImage(f);
  });

  $("pwInput").oninput = () => {
    const r = checkPassword($("pwInput").value);
    const bn = lang === "bn";
    $("pwBar").style.width = r.score + "%";
    $("pwBar").parentElement.setAttribute("aria-valuenow", r.score);
    $("pwResult").innerHTML = $("pwInput").value
      ? `<b>${esc(bn ? r.levelBn : r.level)}</b> - ${r.score}/100 · ${esc(t("entropy").replace("{n}", r.entropy))}` +
        "<ul>" + (bn ? r.tipsBn : r.tips).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>"
      : "";
  };
  $("pwToggle").onclick = () => {
    const inp = $("pwInput");
    inp.type = inp.type === "password" ? "text" : "password";
    $("pwToggle").textContent = inp.type === "password" ? t("show") : t("hide");
    inp.focus();
  };
  $("genLen").oninput = () => { $("genLenVal").textContent = $("genLen").value; };
  $("genBtn").onclick = () => { $("genOut").textContent = makePassword(Number($("genLen").value) || 16); };
  $("copyBtn").onclick = e => $("genOut").textContent && copyText($("genOut").textContent, e.currentTarget);

  $("codecBtn").onclick = async () => {
    const mode = $("codecMode").value;
    const input = $("codecInput").value;
    try {
      const out = mode === "sha256" ? await sha256Hex(input) : codecs[mode](input);
      $("codecResult").textContent = out;
      $("codecCopyBtn").hidden = !out;
    } catch (e) {
      $("codecResult").textContent = t("codecError");
      $("codecCopyBtn").hidden = true;
    }
    $("guess").textContent = input.trim() ? guessEncoding(input) : "";
  };
  $("codecCopyBtn").onclick = e => copyText($("codecResult").textContent, e.currentTarget);

  applyLang();
}

if (typeof module !== "undefined") {
  module.exports = { checkUrl, checkPassword, makePassword, codecs, guessEncoding,
    buildReport, addHistory, entropyBits, editDistance, sha256Hex };
}
