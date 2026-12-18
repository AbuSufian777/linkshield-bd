// LinkShield BD - safety toolkit for students in Bangladesh.
// Tools run in the browser. Links/passwords never leave the device;
// only anonymous public usage totals are counted (opt-out in the app).
// History and language choice stay in localStorage on this device only.
// Bump on every release, together with VERSION + CACHE in sw.js and
// "version" in manifest.webmanifest — that is what triggers updates.
const APP_VERSION = "1.9.0";

// Official domains we recognise. A brand name anywhere else is a warning.
// Keep this list conservative: trusting a wrong domain is worse than
// missing one, so only well-known official domains belong here.
const BRAND_DOMAINS = {
  // Bangladesh mobile money / banks / services
  bkash: ["bkash.com"], nagad: ["nagad.com.bd"], rocket: ["rocket.com.bd"],
  upay: ["upay.com.bd"], dbbl: ["dbbl.com.bd"], bracbank: ["bracbank.com"],
  citybank: ["citybankplc.com"], ebl: ["ebl.com.bd"], pubalibank: ["pubalibangla.com"],
  daraz: ["daraz.com.bd", "daraz.com"], pathao: ["pathao.com"],
  foodpanda: ["foodpanda.com.bd", "foodpanda.com"], chaldal: ["chaldal.com"],
  bikroy: ["bikroy.com"], pickaboo: ["pickaboo.com"], startech: ["startech.com.bd"],
  grameenphone: ["grameenphone.com"], banglalink: ["banglalink.net"],
  robi: ["robi.com.bd"], teletalk: ["teletalk.com.bd"], uiu: ["uiu.ac.bd"],
  // global brands students actually get phished with
  google: ["google.com"], youtube: ["youtube.com", "youtu.be"], gmail: ["gmail.com", "mail.google.com"],
  facebook: ["facebook.com", "fb.watch"], instagram: ["instagram.com"], whatsapp: ["whatsapp.com", "wa.me"],
  telegram: ["telegram.org", "t.me"], microsoft: ["microsoft.com", "office.com", "live.com", "outlook.com"],
  apple: ["apple.com", "icloud.com", "apple.co"], amazon: ["amazon.com", "amzn.to", "a.co"], paypal: ["paypal.com"],
  netflix: ["netflix.com"], linkedin: ["linkedin.com", "lnkd.in"], twitter: ["twitter.com", "x.com"],
  tiktok: ["tiktok.com"], snapchat: ["snapchat.com"], discord: ["discord.com"],
  spotify: ["spotify.com", "spoti.fi"], adobe: ["adobe.com"], dropbox: ["dropbox.com"],
  zoom: ["zoom.us"], github: ["github.com"], gitlab: ["gitlab.com"],
  binance: ["binance.com"], coinbase: ["coinbase.com"], metamask: ["metamask.io"],
  steam: ["steampowered.com", "steamcommunity.com"], roblox: ["roblox.com"],
  minecraft: ["minecraft.net"], garena: ["garena.com"], dhl: ["dhl.com"],
  fedex: ["fedex.com"], ups: ["ups.com"], wikipedia: ["wikipedia.org"],
  openai: ["openai.com", "chatgpt.com"], huggingface: ["huggingface.co"],
  bbc: ["bbc.com", "bbc.co.uk"], prothomalo: ["prothomalo.com"],
  payoneer: ["payoneer.com"], wise: ["wise.com"], skrill: ["skrill.com"]
};
const TRUSTED = [...new Set([
  ...Object.values(BRAND_DOMAINS).flat(),
  "gov.bd", "edu.bd", "ac.bd", "org.bd", "mil.bd", // BD gov / education suffixes
  "gov.uk", "gov.au", "gov.in", "edu", "gov"
])];
const BRANDS = Object.keys(BRAND_DOMAINS);
// Bait words are matched as whole tokens, so "shopping" does not trip "pin"
// and "freedom" does not trip "free".
const BAIT_WORDS = [
  "free", "bonus", "prize", "winner", "won", "gift", "offer", "cashback",
  "verify", "verification", "login", "signin", "secure", "security", "update",
  "account", "scholarship", "stipend", "upobritti", "lottery", "otp", "pin",
  "password", "kyc", "claim", "reward", "rewards", "earn", "earning", "income",
  "job", "jobs", "salary", "loan", "taka", "money", "cash", "refund",
  "suspended", "locked", "urgent", "official", "support", "helpdesk",
  "wallet", "payment", "pay", "discount", "sale", "giveaway", "lucky",
  "ফ্রি", "বোনাস", "উপবৃত্তি", "লটারি", "পুরস্কার", "টাকা", "চাকরি", "জিতুন"
];
const SHORTENERS = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "rb.gy", "is.gd",
  "shorturl.at", "rebrand.ly", "ow.ly", "buff.ly", "tiny.cc", "bl.ink",
  "short.io", "t.ly", "s.id", "v.gd", "qr.ae", "adf.ly", "bc.vc", "ouo.io",
  "shorte.st", "linktr.ee", "beacons.ai", "forms.gle", "discord.gg", "clck.ru",
  "shorten.asia", "surl.li", "dub.sh", "kutt.it", "yourls.org"
];
// Free / user-content hosting: anyone can publish here in minutes, so a
// brand or bait word on one of these deserves extra suspicion. On its own
// it is only a small note (plenty of honest student projects live here).
const FREE_HOSTING = [
  "github.io", "gitlab.io", "netlify.app", "vercel.app", "herokuapp.com",
  "firebaseapp.com", "web.app", "blogspot.com", "wordpress.com",
  "sites.google.com", "weebly.com", "wixsite.com", "replit.dev", "repl.co",
  "glitch.me", "surge.sh", "pages.dev", "workers.dev", "ngrok.io",
  "ngrok-free.app", "trycloudflare.com", "000webhostapp.com", "epizy.com",
  "byethost.com", "awardspace.com", "altervista.org", "neocities.org",
  "codepen.io", "jsfiddle.net", "stackblitz.io", "infinityfreeapp.com",
  "freehostia.com", "hostingerapp.com", "onrender.com", "railway.app",
  "fly.dev", "deno.dev", "streamlit.app", "hf.space", "gradio.live",
  "pythonanywhere.com", "alwaysdata.net", "000webhost.com", "x10host.com"
];
const RISKY_TLDS = [
  "xyz", "top", "click", "loan", "win", "buzz", "icu", "rest", "quest",
  "sbs", "cfd", "zip", "mov", "tk", "ml", "ga", "cf", "gq", "online",
  "site", "website", "store", "shop", "live", "pro", "info", "biz",
  "cc", "me", "fun", "life", "world", "today", "vip", "club", "link"
];
const RISKY_FILES = [
  ".apk", ".exe", ".msi", ".scr", ".bat", ".cmd", ".jar", ".dmg", ".pkg",
  ".zip", ".rar", ".7z", ".iso", ".vbs", ".js", ".jse", ".wsf", ".ps1",
  ".hta", ".com", ".pif", ".reg", ".dll", ".sh", ".deb", ".rpm", ".xapk",
  ".apks", ".ipa", ".mobileconfig"
];
// Two-part public suffixes, so bkash.com.evil.com.bd is read correctly.
const TWO_PART_SUFFIXES = [
  "com.bd", "org.bd", "gov.bd", "edu.bd", "ac.bd", "net.bd", "mil.bd",
  "co.uk", "org.uk", "ac.uk", "gov.uk", "com.au", "net.au", "co.in",
  "com.br", "com.cn", "com.sg", "com.my", "co.jp", "co.kr", "com.pk",
  "com.np", "com.lk", "co.id", "com.ph", "com.vn", "com.tr", "com.eg"
];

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
    .replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t")
    .replace(/rn/g, "m").replace(/vv/g, "w").replace(/@/g, "a")
    .replace(/\$/g, "s").replace(/!/g, "i");
}
// Homograph skeleton: Cyrillic/Greek/fullwidth letters that look Latin.
const CONFUSABLES = {
  "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x", "у": "y",
  "к": "k", "м": "m", "н": "h", "т": "t", "в": "b", "і": "i", "ј": "j",
  "ѕ": "s", "һ": "h", "ԁ": "d", "ɡ": "g", "ⅼ": "l", "ο": "o", "α": "a",
  "ε": "e", "ι": "i", "κ": "k", "ν": "v", "ρ": "p", "τ": "t", "χ": "x",
  "ω": "w", "ß": "b", "ı": "i", "ℓ": "l", "ο": "o"
};
function skeleton(s) {
  let out = "";
  for (const ch of String(s).toLowerCase()) {
    const code = ch.codePointAt(0);
    if (code >= 0xff01 && code <= 0xff5e) out += String.fromCharCode(code - 0xfee0); // fullwidth
    else out += CONFUSABLES[ch] || ch;
  }
  return deLookAlike(out);
}
function shannonEntropy(s) {
  if (!s) return 0;
  const freq = {};
  for (const ch of s) freq[ch] = (freq[ch] || 0) + 1;
  let h = 0;
  for (const n of Object.values(freq)) { const p = n / s.length; h -= p * Math.log2(p); }
  return h;
}
function safeDecode(s) {
  let out = String(s || "");
  for (let i = 0; i < 3; i++) {
    try { const next = decodeURIComponent(out); if (next === out) break; out = next; }
    catch (e) { break; }
  }
  return out;
}
function wordTokens(s) {
  return safeDecode(s).toLowerCase().split(/[^a-z0-9\u0980-\u09ff]+/).filter(Boolean);
}
function registrableDomain(host) {
  const labels = host.split(".").filter(Boolean);
  if (labels.length <= 2) return host;
  const lastTwo = labels.slice(-2).join(".");
  return TWO_PART_SUFFIXES.includes(lastTwo) ? labels.slice(-3).join(".") : lastTwo;
}
function isTrustedHost(host) {
  return TRUSTED.some(d => host === d || host.endsWith("." + d));
}
// Does a host token copy a brand? Exact token, or brand glued to a bait /
// filler word (bkashbonus, securebkash). "pineapple" and "rocketleague"
// must NOT count as apple/rocket.
const BRAND_GLUE = ["bonus", "free", "login", "verify", "secure", "app",
  "online", "bd", "official", "support", "help", "claim", "offer", "pay",
  "wallet", "account", "update", "gift", "prize", "cash", "money", "pro",
  "hub", "zone", "world", "live", "now", "get", "my", "the", "e", "i"];
function tokenCopiesBrand(token, brand) {
  if (token === brand) return true;
  if (/^\d+$/.test(token.slice(brand.length)) && token.startsWith(brand)) return true;
  if (brand.length <= 4) return false; // short brands: exact token only
  for (const glue of BRAND_GLUE) {
    if (token === brand + glue || token === glue + brand) return true;
  }
  return false;
}


// Ideas studied from similar open-source checkers, implemented originally:
// defanged display, URL anatomy, honest confidence (never "100% safe").
function defangUrl(u){return String(u||"").replace(/^https:/i,"hxxps:").replace(/^http:/i,"hxxp:").replace(/\./g,"[.]");}
function urlAnatomy(raw){try{let t=String(raw||"").trim();if(!/^[a-z][a-z0-9+.-]*:/i.test(t))t="https://"+t;const u=new URL(t);return{scheme:u.protocol.replace(":",""),host:u.hostname,port:u.port||"(default)",path:u.pathname||"/",params:[...u.searchParams.keys()],hasUserinfo:!!u.username};}catch(e){return null;}}
function confidenceFor(score,reasons){const n=(reasons||[]).length;if(score>=60)return n>=2?"high":"medium";if(score>=30)return"medium";return n?"medium":"low";}

function checkUrl(raw) {
  const found = []; // {en, bn}
  const add = (en, bn) => found.push({ en, bn });
  let score = 0;
  let severeEarly = false;
  const input = String(raw || "").trim();
  const invalid = () => ({ ok: false, score: 100, level: "Invalid", levelBn: "ভুল লিংক",
    reasons: ["This does not look like a valid link."],
    reasonsBn: ["এটি সঠিক লিংক মনে হচ্ছে না।"], host: "" });
  if (!input || /\s/.test(input)) return invalid();

  // --- dangerous / non-web schemes, before any parsing tricks ---
  const schemeMatch = input.match(/^([a-z][a-z0-9+.-]*):/i);
  const scheme = schemeMatch ? schemeMatch[1].toLowerCase() : "";
  if (["javascript", "vbscript", "data", "blob", "file", "intent",
       "market", "chrome", "about", "ms-msdt", "search-ms"].includes(scheme)) {
    add("This is a '" + scheme + ":' link, not a normal web page. Never tap it from a chat.",
        "এটি '" + scheme + ":' লিংক, সাধারণ ওয়েব পেজ নয়। চ্যাট থেকে কখনো ট্যাপ করবেন না।");
    return { ok: true, host: "", score: 95, level: "High risk", levelBn: "বেশি ঝুঁকি",
      reasons: found.map(r => r.en), reasonsBn: found.map(r => r.bn) };
  }
  if (scheme === "view-source") {
    add("A 'view-source:' link hides where it really leads.", "'view-source:' লিংক আসল গন্তব্য লুকায়।");
    score += 40;
  } else if (["mailto", "tel", "sms", "geo"].includes(scheme)) {
    add("This is a '" + scheme + ":' link, not a website. Check the number/address yourself.",
        "এটি '" + scheme + ":' লিংক, ওয়েবসাইট নয়। নম্বর/ঠিকানা নিজে যাচাই করুন।");
    return { ok: true, host: "", score: 20, level: "Looks okay", levelBn: "ঠিক আছে মনে হচ্ছে",
      reasons: found.map(r => r.en), reasonsBn: found.map(r => r.bn) };
  }

  // --- invisible / direction-flipping characters anywhere in the link ---
  if (/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/.test(input)) {
    score += 40;
    add("The link contains invisible or text-flipping characters - a trick to disguise the real address.",
        "লিংকে অদৃশ্য বা লেখা-উল্টানো অক্ষর আছে — আসল ঠিকানা লুকানোর কৌশল।");
  }
  if (input.includes("\\")) {
    score += 25;
    const authorityPart = input.replace(/^[a-z][a-z0-9+.-]*:/i, "").replace(/^[\\/]+/, "").split(/[/?#]/)[0];
    if (authorityPart.includes("\\")) { score += 25; severeEarly = true; }
    add("Backslashes in the link. Browsers treat them like slashes, so the real site may not be the one you read.",
        "লিংকে ব্যাকস্ল্যাশ আছে। ব্রাউজার এগুলোকে স্ল্যাশ ধরে, তাই পড়া সাইটটাই আসল নাও হতে পারে।");
  }

  let url;
  try {
    const cleaned = input.replace(/^view-source:/i, "").replace(/\\/g, "/");
    url = new URL(/^https?:\/\//i.test(cleaned) ? cleaned : "https://" + cleaned);
    if (!url.hostname) throw new Error("bad");
  } catch (e) { return invalid(); }

  const rawAuthority = input.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[/?#]/)[0];
  const rawHost = rawAuthority.split("@").pop().replace(/:\d+$/, "").toLowerCase();
  const host = url.hostname.toLowerCase().replace(/\.$/, ""); // trailing dot = same site
  const registrable = registrableDomain(host);
  const labels = host.split(".").filter(Boolean);
  const regLabels = registrable.split(".");
  const subdomains = labels.slice(0, labels.length - regLabels.length);
  const mainLabel = regLabels[0] || "";
  const tld = labels[labels.length - 1] || "";
  const freeHosting = FREE_HOSTING.find(d => host === d || host.endsWith("." + d));
  // user-content subdomains of a trusted brand are not the brand itself
  const trusted = isTrustedHost(host) && !freeHosting;
  const decodedPath = safeDecode(url.pathname + url.search).toLowerCase();
  const platformLabels = freeHosting ? freeHosting.split(".") : [];
  const hostTokens = labels.slice(0, labels.length - platformLabels.length)
    .flatMap(l => l.split("-")).filter(Boolean);
  const pathTokens = wordTokens(url.pathname);
  const allTokens = [...hostTokens, ...pathTokens, ...wordTokens(url.search)];
  let severe = severeEarly; // signals that even a trusted host cannot excuse

  // --- scheme / transport ---
  if (url.protocol !== "https:") { score += 20; add("No HTTPS. The connection is not encrypted.", "HTTPS নেই। সংযোগটি এনক্রিপ্ট করা নয়।"); }

  // --- IP addresses in every costume ---
  const isIpv4 = /^\d+\.\d+\.\d+\.\d+$/.test(host);
  const isIpv6 = host.includes(":");
  const obfuscatedIp = /^(0x[0-9a-f]+|\d{6,})$/.test(rawHost.replace(/[\[\]]/g, ""))
    || /^0\d+(\.0?\d+){1,3}$/.test(rawHost) || /^\d+\.\d+$/.test(rawHost);
  if (isIpv4 || isIpv6) {
    score += 35;
    add("The link uses a raw IP address instead of a domain name.", "ডোমেইনের বদলে সরাসরি IP ঠিকানা ব্যবহার করা হয়েছে।");
    const oct = host.split(".").map(Number);
    if (isIpv4 && (oct[0] === 10 || oct[0] === 127 || (oct[0] === 172 && oct[1] >= 16 && oct[1] <= 31)
        || (oct[0] === 192 && oct[1] === 168) || oct[0] === 0)) {
      score += 15; add("That IP is a private/local address, not a public website.", "ওই IP ব্যক্তিগত/লোকাল ঠিকানা, পাবলিক ওয়েবসাইট নয়।");
    }
    if (obfuscatedIp) { score += 20; add("The IP is written in a disguised form (hex/octal/single number).", "IP-টি ছদ্মবেশে লেখা (হেক্স/অক্টাল/একক সংখ্যা)।"); }
  } else if (!host.includes(".")) {
    return invalid();
  }

  // --- homograph / unicode / encoding tricks in the host ---
  if (/[^\x00-\x7f]/.test(rawHost)) {
    score += 35;
    add("The domain contains non-English look-alike letters. Read it letter by letter.",
        "ডোমেইনে ইংরেজি-সদৃশ অন্য অক্ষর আছে। অক্ষর ধরে ধরে পড়ুন।");
  }
  if (host.includes("xn--")) { score += 30; add("Punycode domain (xn--) - often used to fake real brand names.", "Punycode ডোমেইন (xn--) — আসল ব্র্যান্ডের নাম নকল করতে ব্যবহৃত হয়।"); }
  if (rawHost.includes("%")) {
    score += 45; severe = true;
    add("Encoded characters (%) inside the domain itself - the address you see is not the address you get.",
        "ডোমেইনের ভেতরেই এনকোড করা অক্ষর (%) — যা দেখছেন তা আসল ঠিকানা নয়।");
  }
  if (/%25[0-9a-f]{2}/i.test(input)) {
    score += 20;
    add("Double-encoded text (%25...) in the link, used to slip past filters.",
        "লিংকে ডাবল-এনকোড করা লেখা (%25...) — ফিল্টার ফাঁকি দিতে ব্যবহৃত হয়।");
  }
  if (/%(2f|5c|40|2e)/i.test(url.pathname)) {
    score += 15;
    add("Encoded slash/backslash/@/dot in the path, hiding the real page structure.",
        "পাথে এনকোড করা স্ল্যাশ/ব্যাকস্ল্যাশ/@/ডট — আসল পেজের গঠন লুকানো।");
  }

  // --- credentials / @ tricks ---
  if (url.username || url.password) {
    score += 40; severe = true;
    add("The link hides the real site after an @ sign. Everything before @ is decoration.",
        "@ চিহ্নের পরে আসল সাইট লুকানো হয়েছে। @-এর আগের সবকিছু সাজানো।");
    const userinfo = safeDecode(url.username + " " + url.password).toLowerCase();
    if (BRANDS.some(b => userinfo.includes(b)) || TRUSTED.some(d => userinfo.includes(d))) {
      score += 20;
      add("A trusted-looking name is placed before the @ to fool you. The real domain is " + registrable + ".",
          "@-এর আগে বিশ্বস্ত নাম বসিয়ে ধোঁকা দেওয়া হয়েছে। আসল ডোমেইন " + registrable + "।");
    }
  }
  if ((input.match(/@/g) || []).length >= 2 && !url.username) {
    score += 10; add("Multiple @ signs in the link, which can confuse where it really goes.", "লিংকে একাধিক @ চিহ্ন — আসল গন্তব্য গুলিয়ে যেতে পারে।");
  }

  // --- structure ---
  if ((host.match(/-/g) || []).length >= 3) { score += 15; add("Many hyphens in the domain, a common fake-site trick.", "ডোমেইনে অনেক হাইফেন — ভুয়া সাইটের পরিচিত কৌশল।"); }
  if (subdomains.length >= 3) { score += 15; add("Too many subdomains. Real sites rarely need this many.", "অতিরিক্ত সাবডোমেইন। আসল সাইটে এত লাগে না।"); }
  if (mainLabel.length >= 26 && !trusted) { score += 10; add("Very long domain name, often stuffed with bait words.", "খুব লম্বা ডোমেইন নাম — প্রায়ই লোভনীয় শব্দ ঠাসা থাকে।"); }
  if (url.port && !["80", "443"].includes(url.port)) { score += 15; add("Unusual port (" + url.port + "). Real login pages almost never use one.", "অস্বাভাবিক পোর্ট (" + url.port + ")। আসল লগইন পেজে এমন থাকে না।"); }
  if (input.length > 120) { score += 10; add("Very long link, which can hide the real destination.", "খুব লম্বা লিংক — আসল গন্তব্য লুকাতে পারে।"); }
  const paramCount = [...url.searchParams.keys()].length;
  if (paramCount >= 7) { score += 10; add("Many tracking/redirect parameters (" + paramCount + ") stuffed into the link.", "লিংকে অনেক ট্র্যাকিং/রিডাইরেক্ট প্যারামিটার (" + paramCount + ") ঠাসা।"); }

  // --- random-looking (DGA-style) domain ---
  if (!trusted && !isIpv4 && !isIpv6) {
    const core = mainLabel.replace(/-/g, "");
    const letters = core.replace(/[^a-z]/g, "");
    const vowels = (letters.match(/[aeiou]/g) || []).length;
    const vowelRatio = letters.length ? vowels / letters.length : 0;
    const digitRatio = core.length ? (core.match(/\d/g) || []).length / core.length : 0;
    const consonantRun = (letters.match(/[^aeiou]{5,}/) || [""])[0].length;
    let dga = 0;
    if (core.length >= 10 && shannonEntropy(core) >= 3.4 && vowelRatio < 0.28) dga++;
    if (digitRatio >= 0.35 && core.length >= 8) dga++;
    if (consonantRun >= 6) dga++;
    if (dga >= 2) {
      score += 30;
      add("The domain looks randomly generated, like malware/scam domains that are thrown away after use.",
          "ডোমেইনটি এলোমেলোভাবে তৈরি মনে হচ্ছে — ব্যবহারের পর ফেলে দেওয়া স্ক্যাম ডোমেইনের মতো।");
    } else if (dga === 1) {
      score += 15;
      add("The domain name looks a bit random. Check who sent it.", "ডোমেইন নামটি কিছুটা এলোমেলো মনে হচ্ছে। কে পাঠিয়েছে যাচাই করুন।");
    }
  }

  // --- shorteners / free hosting / risky endings ---
  if (SHORTENERS.includes(host) || SHORTENERS.includes(registrable)) {
    score += 30;
    add("Shortened link - you cannot see where it really goes.", "ছোট করা লিংক — আসলে কোথায় যাবে দেখা যাচ্ছে না।");
  }
  if (freeHosting) {
    score += 15;
    add("Hosted on free user-content hosting (" + freeHosting + ") - anyone can publish a page there in minutes.",
        "ফ্রি ইউজার-হোস্টিংয়ে (" + freeHosting + ") রাখা — যে কেউ মিনিটে পেজ বানাতে পারে।");
  }
  if (RISKY_TLDS.includes(tld) && !trusted) {
    score += ["tk", "ml", "ga", "cf", "gq", "zip", "mov"].includes(tld) ? 20 : 12;
    add("Cheap throwaway domain ending (." + tld + "), common for scam sites.",
        "সস্তা একবার-ব্যবহারের ডোমেইন (." + tld + ") — প্রতারণার সাইটে বেশি দেখা যায়।");
  }

  // --- downloads ---
  const pathLower = decodedPath.split("?")[0];
  const riskyFile = RISKY_FILES.find(f => pathLower.endsWith(f));
  const doubleExt = /\.(pdf|jpg|jpeg|png|doc|docx|xls|xlsx|txt|mp4)\.(exe|apk|scr|bat|jar|msi|vbs|js)$/.test(pathLower);
  if (doubleExt) {
    score += trusted ? 30 : 60; severe = true;
    add("Double file extension (like .pdf.exe) - a document in disguise that is really a program.",
        "ডাবল ফাইল এক্সটেনশন (.pdf.exe-এর মতো) — ডকুমেন্টের ছদ্মবেশে আসলে প্রোগ্রাম।");
  } else if (riskyFile) {
    score += trusted ? 15 : 50; severe = true;
    add("This link downloads a " + riskyFile + " file. Never install apps from a chat link.",
        "এই লিংক " + riskyFile + " ফাইল ডাউনলোড করে। চ্যাটের লিংক থেকে কখনো অ্যাপ ইনস্টল করবেন না।");
  }

  // --- open redirects to somewhere else ---
  const REDIRECT_KEYS = ["redirect", "redirect_uri", "redirecturl", "url", "next",
    "return", "returnurl", "return_url", "goto", "dest", "destination",
    "continue", "target", "link", "out", "callback", "r", "u", "to", "forward"];
  for (const [key, value] of url.searchParams.entries()) {
    if (!REDIRECT_KEYS.includes(key.toLowerCase())) continue;
    const dest = safeDecode(value).trim();
    if (/^(javascript|data|vbscript):/i.test(dest)) {
      score += 60; severe = true;
      add("The redirect parameter contains a script link. Do not tap it.", "রিডাইরেক্ট প্যারামিটারে স্ক্রিপ্ট লিংক আছে। ট্যাপ করবেন না।");
      break;
    }
    const destMatch = dest.match(/^(?:https?:)?\/\/([^/?#]+)/i);
    if (destMatch) {
      const destHost = destMatch[1].split("@").pop().split(":")[0].toLowerCase().replace(/\.$/, "");
      if (destHost && destHost !== host && registrableDomain(destHost) !== registrable) {
        score += trusted ? 25 : 30; severe = true;
        add("The link redirects through another address (" + destHost + "), hiding the final page.",
            "লিংকটি অন্য ঠিকানা (" + destHost + ") ঘুরে যায় — শেষ পেজ লুকানো।");
        break;
      }
    }
  }
  if (/\/(https?:\/\/|www\.)/i.test(decodedPath) && !trusted) {
    score += 20;
    add("A second web address is buried inside this link's path.", "এই লিংকের পাথের ভেতরে আরেকটি ওয়েব ঠিকানা লুকানো আছে।");
  }

  // --- brand parked as subdomain of someone else ---
  for (const d of TRUSTED) {
    if ((host.startsWith(d + ".") || host.includes("." + d + ".")) && !trusted) {
      score += 40;
      add("'" + d + "' is only a subdomain here. The real domain is " + registrable + ".",
          "'" + d + "' এখানে শুধু সাবডোমেইন। আসল ডোমেইন " + registrable + "।");
      break;
    }
  }

  // --- bait words (token-matched, decoded, EN + Bangla) ---
  const bait = BAIT_WORDS.filter(w => allTokens.includes(w));
  if (bait.length && !trusted) {
    score += Math.min(30, bait.length * 10);
    add("Uses bait words (" + bait.slice(0, 6).join(", ") + ") but is not the official domain.",
        "লোভনীয় শব্দ (" + bait.slice(0, 6).join(", ") + ") ব্যবহার করেছে, কিন্তু এটি অফিসিয়াল ডোমেইন নয়।");
  }

  // --- brand copying: host tokens, skeleton, typos, path ---
  if (!trusted) {
    let brandHit = null, brandKind = "";
    const skelTokens = hostTokens.map(t => skeleton(t));
    for (const brand of BRANDS) {
      if (hostTokens.some(t => tokenCopiesBrand(t, brand))) { brandHit = brand; brandKind = "copy"; break; }
    }
    if (!brandHit) {
      for (const brand of BRANDS) {
        if (skelTokens.some(t => t !== brand && tokenCopiesBrand(t, brand))) { brandHit = brand; brandKind = "lookalike"; break; }
        // joined labels: b-kash, bk-ash style splitting
        const joined = skeleton(labels.slice(0, -1).join("").replace(/-/g, ""));
        if (brand.length >= 5 && tokenCopiesBrand(joined, brand)
            && !hostTokens.some(t => tokenCopiesBrand(t, brand))) { brandHit = brand; brandKind = "lookalike"; break; }
      }
    }
    if (!brandHit) {
      for (const brand of BRANDS) {
        if (brand.length < 5) continue;
        const typo = skelTokens.some(t => t.length >= 4
          && Math.abs(t.length - brand.length) <= 1 && editDistance(t, brand) <= 1);
        if (typo) { brandHit = brand; brandKind = "typo"; break; }
      }
    }
    if (brandHit && brandKind === "copy") {
      score += 35;
      add("The domain copies the name '" + brandHit + "' but is not the real site (official: "
          + BRAND_DOMAINS[brandHit][0] + ").",
          "ডোমেইনটি '" + brandHit + "' নাম নকল করেছে, কিন্তু এটি আসল সাইট নয় (অফিসিয়াল: "
          + BRAND_DOMAINS[brandHit][0] + ")।");
    } else if (brandHit) {
      score += 35;
      add("The domain is a look-alike spelling of '" + brandHit + "'. Read it letter by letter.",
          "ডোমেইনটি '" + brandHit + "'-এর মতো দেখতে বানান। অক্ষর ধরে ধরে পড়ুন।");
    } else {
      // brand only in the path of an unrelated domain: evil.example/bkash/login
      const pathBrand = BRANDS.find(b => b.length >= 4 && pathTokens.some(t => tokenCopiesBrand(t, b)));
      if (pathBrand) {
        score += 25;
        add("'" + pathBrand + "' appears in the page path, but the domain itself is " + registrable + " - not the official site.",
            "পেজের পাথে '" + pathBrand + "' আছে, কিন্তু ডোমেইনটি " + registrable + " — অফিসিয়াল সাইট নয়।");
      }
    }
  }

  // --- sensitive paths / query keys on unofficial domains ---
  if (!trusted) {
    const sensitive = ["otp", "password", "kyc", "verify", "verification",
      "login", "signin", "wallet", "claim", "bonus", "reset", "recover",
      "unlock", "suspended", "secure", "account"];
    const hit = sensitive.filter(w => pathTokens.includes(w));
    if (hit.length) {
      score += hit.some(w => ["otp", "password", "kyc"].includes(w)) ? 25 : 15;
      add("The page path asks for sensitive things (" + hit.slice(0, 4).join(", ") + ") on an unofficial domain.",
          "অনঅফিসিয়াল ডোমেইনের পেজে সংবেদনশীল জিনিস (" + hit.slice(0, 4).join(", ") + ") চাওয়া হচ্ছে।");
    }
    const badKeys = [...url.searchParams.keys()].map(k => k.toLowerCase())
      .filter(k => ["otp", "pin", "password", "passwd", "token", "secret", "cvv"].includes(k));
    if (badKeys.length) {
      score += 20;
      add("The link itself carries a " + badKeys[0] + " value. Real services never put that in a link.",
          "লিংকের ভেতরেই " + badKeys[0] + " মান আছে। আসল সার্ভিস কখনো লিংকে এটি দেয় না।");
    }
  }

  const gluedBait = hostTokens.some(t => BAIT_WORDS.some(w => w.length >= 4 && t.length > w.length && t.includes(w)));
  if (!trusted && score >= 35 && (bait.length || gluedBait)
      && found.some(r => r.en.includes("copies the name") || r.en.includes("look-alike spelling"))) {
    score += 15;
    add("A copied brand name plus bait words is the classic scam combination.",
        "নকল ব্র্যান্ড নাম আর লোভনীয় শব্দ একসঙ্গে — প্রতারণার চিরায়ত মিশ্রণ।");
  }

  // --- trusted finish: cap small noise, never excuse severe signals ---
  if (trusted) {
    if (!severe) score = Math.min(score, 10);
    add("This matches a known official domain (" + registrable + ").",
        "এটি পরিচিত অফিসিয়াল ডোমেইনের (" + registrable + ") সঙ্গে মিলেছে।");
  }
  if (!found.length) add("No obvious red flags found. Still check the sender before you tap.",
                         "স্পষ্ট কোনো বিপদচিহ্ন পাওয়া যায়নি। তবু ট্যাপ করার আগে প্রেরক যাচাই করুন।");

  score = Math.max(0, Math.min(100, score));
  const level = score >= 60 ? "High risk" : score >= 30 ? "Be careful" : "Looks okay";
  const levelBn = score >= 60 ? "বেশি ঝুঁকি" : score >= 30 ? "সাবধান" : "ঠিক আছে মনে হচ্ছে";
  const reasons = found.map(r => r.en);
  return { ok: true, host, score, level, levelBn, reasons,
    reasonsBn: found.map(r => r.bn), defanged: defangUrl(input),
    anatomy: urlAnatomy(input), confidence: confidenceFor(score, reasons) };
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
  const extra = r.defanged ? ["Defanged: "+r.defanged, "Confidence: "+(r.confidence||"medium")+" (advisory, never a guarantee)", r.anatomy?("Parts: "+r.anatomy.scheme+" | "+r.anatomy.host+" | "+r.anatomy.path):""] : [];
  const bn = lang === "bn";
  const lines = bn
    ? ["🛡️ LinkShield BD রিপোর্ট", "লিংক: " + input,
       "ফলাফল: " + r.levelBn + " — ঝুঁকি " + r.score + "/100",
       ...extra, ...r.reasonsBn.map(x => "• " + x),
       "PIN বা OTP কাউকে দেবেন না।"]
    : ["🛡️ LinkShield BD report", "Link: " + input,
       "Result: " + r.level + " - risk " + r.score + "/100",
       ...extra, ...r.reasons.map(x => "• " + x),
       "Never share your PIN or OTP."];
  return lines.join("\n");
}

// Share the app itself (top + footer buttons). Always the live link,
// even from the APK / offline copy, so friends land on the newest page.
const SITE_URL = "https://abusufian777.github.io/linkshield-bd/";
function buildSharePayload(lang) {
  const bn = lang === "bn";
  return {
    title: "LinkShield BD",
    text: bn
      ? "🛡️ LinkShield BD — ট্যাপ করার আগে লিংক যাচাই করুন, ভুয়া bKash/Nagad ও প্রতারণার SMS ধরুন। ফ্রি, বাংলা+English:"
      : "🛡️ LinkShield BD — check a link before you tap. Catch fake bKash/Nagad and scam SMS. Free, Bangla + English:",
    url: SITE_URL
  };
}

// History: newest first, no duplicates, capped. Pure so it can be tested.
function addHistory(list, item, cap) {
  const rest = (list || []).filter(x => x.url !== item.url);
  return [item, ...rest].slice(0, cap || 20);
}


// ---- scam message + bulk analysis (pure, testable) ----
// Pull links out of a pasted SMS/chat message, including bare domains
// like bkash-bonus-free.example/claim that have no https:// in front.
function extractUrls(text) {
  const raw = String(text || "");
  const found = [];
  const seen = new Set();
  const push = u => {
    u = u.replace(/[)\]}>.,;:!?'"”’]+$/g, "");
    const key = u.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "");
    if (u && !seen.has(key)) { seen.add(key); found.push(u); }
  };
  for (const m of raw.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"']+/gi)) push(m[0]);
  for (const m of raw.matchAll(/\b(?:[a-z0-9-]+\.)+(?:com|net|org|xyz|top|click|online|site|info|biz|io|co|me|live|pro|example|test|ly|at|gy|cc|app|dev|page|link|club|vip|today|world|life|fun|cc|tk|zip|mov|bd|ac\.bd|com\.bd|gov\.bd|edu\.bd)(?:\/[^\s<>"']*)?/gi)) {
    // skip things that are really email addresses or plain sentences
    const before = raw[m.index - 1] || "";
    if (before !== "@") push(m[0]);
  }
  return found.slice(0, 20);
}

const MSG_SIGNALS = [
  { score: 35, re: /\b(otp|pin|password|passcode|cvv)\b|পিন|ওটিপি|পাসওয়ার্ড/i,
    en: "It mentions PIN / OTP / password. Real bKash, Nagad or banks never ask for these by message or link.",
    bn: "এতে PIN / OTP / পাসওয়ার্ডের কথা আছে। আসল bKash, Nagad বা ব্যাংক কখনো মেসেজ বা লিংকে এগুলো চায় না।" },
  { score: 20, re: /\b(urgent|immediately|right now|today only|last chance|hurry|expires?|within \d+ (?:minute|hour)s?|account (?:will be )?(?:blocked|suspended|closed|locked))\b|জরুরি|এখনই|আজই|শেষ সুযোগ|বন্ধ হয়ে যাবে|ekhoni|taratari/i,
    en: "Pressure / urgency language - scammers rush you so you do not think.",
    bn: "তাড়াহুড়া / জরুরি ভাষা — প্রতারকরা ভাবার সময় না দিতেই তাড়া দেয়।" },
  { score: 20, re: /\b(congratulations|you (?:have )?won|winner|prize|lottery|free (?:bonus|money|taka|data|mb)|bonus|gift|cashback|reward)\b|অভিনন্দন|জিতেছেন|পুরস্কার|লটারি|ফ্রি|বোনাস|উপহার|jitechen|bonus/i,
    en: "Prize / free-money bait. Unexpected winnings are almost always a trap.",
    bn: "পুরস্কার / ফ্রি টাকার লোভ। অপ্রত্যাশিত জয় প্রায় সবসময়ই ফাঁদ।" },
  { score: 15, re: /\b(verify|verification|kyc|update your account|confirm your|login|sign in|claim now|click (?:here|the link)|tap the link)\b|যাচাই|ক্লিক করুন|লিংকে|verify korun|click korun/i,
    en: "It pushes you to verify / log in / claim through a link.",
    bn: "লিংকের মাধ্যমে যাচাই / লগইন / দাবি করতে চাপ দিচ্ছে।" },
  { score: 15, re: /\b(bkash|nagad|rocket|upay|dbbl|bank|uiu|scholarship|stipend|gov(?:ernment)?|police|army|customs)\b|বিকাশ|নগদ|ব্যাংক|উপবৃত্তি|স্কলারশিপ/i,
    en: "It uses a trusted name (bank / mobile money / university / government). Check whether the sender and domain are really theirs.",
    bn: "বিশ্বস্ত নাম (ব্যাংক / মোবাইল মানি / বিশ্ববিদ্যালয় / সরকার) ব্যবহার করেছে। প্রেরক ও ডোমেইন সত্যিই তাদের কিনা যাচাই করুন।" },
  { score: 10, re: /\b(send money|pay (?:now|first)|processing fee|registration fee|advance|deposit)\b|টাকা পাঠান|ফি দিন|আগে টাকা/i,
    en: "It asks for money / a fee first - a classic advance-fee scam pattern.",
    bn: "আগে টাকা / ফি চাইছে — আগাম-ফি প্রতারণার চিরায়ত ধরন।" },
  { score: 10, re: /(?:\+?880|0)1[3-9]\d{8}/,
    en: "A personal mobile number is given for contact instead of an official helpline.",
    bn: "অফিসিয়াল হেল্পলাইনের বদলে ব্যক্তিগত মোবাইল নম্বরে যোগাযোগ করতে বলা হয়েছে।" }
];

function analyzeMessage(text) {
  const input = String(text || "").trim();
  const found = [];
  let score = 0;
  for (const s of MSG_SIGNALS) {
    if (s.re.test(input)) { score += s.score; found.push({ en: s.en, bn: s.bn }); }
  }
  const links = extractUrls(input).map(u => ({ url: u, result: checkUrl(u) }));
  const worst = links.reduce((m, l) => Math.max(m, l.result.score), 0);
  if (links.length) {
    // the riskiest link drives most of the message score
    score = Math.round(score * 0.6 + worst * 0.7);
    if (worst >= 60) found.push({
      en: "A link inside the message is high risk (" + worst + "/100). Do not open it.",
      bn: "মেসেজের ভেতরের একটি লিংক বেশি ঝুঁকির (" + worst + "/100)। খুলবেন না।" });
    else if (worst >= 30) found.push({
      en: "A link inside the message needs caution (" + worst + "/100).",
      bn: "মেসেজের ভেতরের একটি লিংকে সাবধানতা দরকার (" + worst + "/100)।" });
  } else if (input) {
    found.push({ en: "No link found in the message. Still verify the sender before acting.",
                 bn: "মেসেজে কোনো লিংক পাওয়া যায়নি। তবু কাজ করার আগে প্রেরক যাচাই করুন।" });
  }
  if (!input) return { ok: false, score: 0, level: "Empty", levelBn: "খালি", links: [], reasons: [], reasonsBn: [] };
  if (!found.length) found.push({ en: "No obvious scam patterns found. Still check the sender.",
                                   bn: "স্পষ্ট প্রতারণার ধরন পাওয়া যায়নি। তবু প্রেরক যাচাই করুন।" });
  score = Math.max(0, Math.min(100, score));
  const level = score >= 60 ? "High risk" : score >= 30 ? "Be careful" : "Looks okay";
  const levelBn = score >= 60 ? "বেশি ঝুঁকি" : score >= 30 ? "সাবধান" : "ঠিক আছে মনে হচ্ছে";
  return { ok: true, score, level, levelBn, links,
    reasons: found.map(r => r.en), reasonsBn: found.map(r => r.bn) };
}

// Bulk: one link per line (or any pasted text), max 20, riskiest first.
function checkBulk(text) {
  // each non-empty line that is a single token counts as a link, even
  // with an unusual ending; otherwise fall back to extracting from text
  const lines = String(text || "").split(/\n/).map(s => s.trim()).filter(Boolean);
  const single = lines.filter(s => !/\s/.test(s) && s.includes("."));
  const urls = (single.length ? [...new Set(single)] : extractUrls(lines.join(" "))).slice(0, 20);
  const items = urls.map(u => ({ url: u, result: checkUrl(u) }))
    .sort((x, y) => y.result.score - x.result.score);
  return { items,
    high: items.filter(i => i.result.score >= 60).length,
    warn: items.filter(i => i.result.score >= 30 && i.result.score < 60).length,
    ok: items.filter(i => i.result.score < 30).length };
}

function buildBulkReport(bulk, lang) {
  const bn = lang === "bn";
  const head = bn
    ? ["🛡️ LinkShield BD বাল্ক রিপোর্ট",
       "মোট " + bulk.items.length + "টি লিংক · বেশি ঝুঁকি " + bulk.high + " · সাবধান " + bulk.warn + " · ঠিক আছে " + bulk.ok]
    : ["🛡️ LinkShield BD bulk report",
       bulk.items.length + " links · high risk " + bulk.high + " · be careful " + bulk.warn + " · looks okay " + bulk.ok];
  return [...head,
    ...bulk.items.map(i => "- [" + i.result.score + "/100 " +
      (bn ? i.result.levelBn : i.result.level) + "] " + i.url),
    bn ? "PIN বা OTP কাউকে দেবেন না।" : "Never share your PIN or OTP."].join("\n");
}

function buildMessageReport(text, r, lang) {
  const bn = lang === "bn";
  return [bn ? "🛡️ LinkShield BD মেসেজ রিপোর্ট" : "🛡️ LinkShield BD message report",
    (bn ? "ফলাফল: " : "Result: ") + (bn ? r.levelBn : r.level) + " - " + r.score + "/100",
    ...(bn ? r.reasonsBn : r.reasons).map(x => "• " + x),
    ...r.links.map(l => "- [" + l.result.score + "/100] " + l.url),
    bn ? "PIN বা OTP কাউকে দেবেন না।" : "Never share your PIN or OTP."].join("\n");
}


// ---- Shield Assistant chatbot (pure, rule-based, no external API) ----
// Answers common safety questions in English/Bangla/Banglish, and any
// link pasted into the chat is run through the same checker as the page.
const CHAT_INTENTS = [
  { re: /^(hi|hello|hey|assalamu|সালাম|হাই|হ্যালো)\b/i,
    en: "Hello! Paste any suspicious link here and I will check it. You can also ask me about OTP, bKash scams or strong passwords.",
    bn: "হ্যালো! সন্দেহজনক কোনো লিংক এখানে বসান, আমি যাচাই করে দেব। OTP, bKash প্রতারণা বা শক্তিশালী পাসওয়ার্ড নিয়েও জিজ্ঞেস করতে পারেন।" },
  { re: /\b(otp|pin|passcode|cvv)\b|ওটিপি|পিন কোড/i,
    en: "Never share your PIN or OTP with anyone — not by call, SMS or link. Real bKash, Nagad and banks never ask for them. If someone asks, it is a scam: hang up and do not tap the link.",
    bn: "PIN বা OTP কাউকে দেবেন না — কল, SMS বা লিংক, কোনোভাবেই না। আসল bKash, Nagad বা ব্যাংক কখনো এগুলো চায় না। কেউ চাইলে সেটি প্রতারণা: কল কেটে দিন, লিংকে ট্যাপ করবেন না।" },
  { re: /\b(bkash|nagad|rocket|upay)\b|বিকাশ|নগদ|রকেট/i,
    en: "Official sites: bkash.com and nagad.com.bd — check the domain letter by letter. Bonus/prize links like bkash-bonus-free are fake. Paste the link here and I will score it for you.",
    bn: "অফিসিয়াল সাইট: bkash.com ও nagad.com.bd — ডোমেইন অক্ষর ধরে ধরে যাচাই করুন। bkash-bonus-free ধরনের বোনাস/পুরস্কারের লিংক ভুয়া। লিংকটি এখানে বসান, আমি স্কোর করে দেব।" },
  { re: /phishing|fake link|scam|প্রতারণা|ভুয়া|ফিশিং/i,
    en: "Phishing = a fake page that copies a real brand to steal your PIN/password. Warning signs: misspelled domain, bonus/prize bait, urgency, shortened links, APK downloads. Paste the link here for a risk score.",
    bn: "ফিশিং = আসল ব্র্যান্ডের নকল পেজ, যা আপনার PIN/পাসওয়ার্ড চুরি করে। লক্ষণ: ভুল বানানের ডোমেইন, বোনাস/পুরস্কারের লোভ, তাড়াহুড়া, ছোট লিংক, APK ডাউনলোড। ঝুঁকির স্কোর পেতে লিংকটি এখানে বসান।" },
  { re: /password|পাসওয়ার্ড/i,
    en: "Use a long, different password for every account (16+ characters), never your name, birthday or 123456. Try the Password Lab on this page to test and generate one — it never leaves your device.",
    bn: "প্রতিটি অ্যাকাউন্টে লম্বা ও আলাদা পাসওয়ার্ড ব্যবহার করুন (১৬+ অক্ষর), নাম, জন্মতারিখ বা 123456 নয়। এই পেজের পাসওয়ার্ড ল্যাবে পরীক্ষা ও তৈরি করে দেখুন — এটি আপনার ডিভাইস ছেড়ে যায় না।" },
  { re: /hack|compromis|stolen|হ্যাক|চুরি হয়ে/i,
    en: "If your account may be hacked: 1) change the password from the official app/site, 2) turn on 2-step verification, 3) log out other sessions, 4) for bKash/bank call the official helpline from the app — never a number in an SMS.",
    bn: "অ্যাকাউন্ট হ্যাক হয়েছে মনে হলে: ১) অফিসিয়াল অ্যাপ/সাইট থেকে পাসওয়ার্ড বদলান, ২) 2-step verification চালু করুন, ৩) অন্য সেশন লগ আউট করুন, ৪) bKash/ব্যাংকের জন্য অ্যাপের অফিসিয়াল হেল্পলাইনে কল করুন — SMS-এর নম্বরে নয়।" },
  { re: /2.?step|two.?factor|2fa|verification on/i,
    en: "Turn on 2-step verification for Gmail, Facebook and bKash. Even if someone steals your password, they still cannot log in without the second step.",
    bn: "Gmail, Facebook ও bKash-এ 2-step verification চালু করুন। কেউ পাসওয়ার্ড চুরি করলেও দ্বিতীয় ধাপ ছাড়া লগইন করতে পারবে না।" },
  { re: /\bqr\b|কিউআর/i,
    en: "A QR code can hide a scam link. Use the QR checker on this page: upload or paste the QR screenshot and the link inside is checked before you open it. (Chrome / Edge)",
    bn: "QR কোডে প্রতারণার লিংক লুকানো থাকতে পারে। এই পেজের QR যাচাই ব্যবহার করুন: QR স্ক্রিনশট আপলোড বা পেস্ট করলে ভেতরের লিংক খোলার আগেই যাচাই হবে। (Chrome / Edge)" },
  { re: /scholarship|stipend|উপবৃত্তি|স্কলারশিপ/i,
    en: "Real scholarships never ask for a fee or PIN through a random link. Check the official university/government domain letter by letter, and paste the link here — I will check it.",
    bn: "আসল স্কলারশিপ কখনো অচেনা লিংকে ফি বা PIN চায় না। বিশ্ববিদ্যালয়/সরকারের অফিসিয়াল ডোমেইন অক্ষর ধরে যাচাই করুন, আর লিংকটি এখানে বসান — আমি যাচাই করে দেব।" },
  { re: /apk|download.*app|install.*app|অ্যাপ ডাউনলোড/i,
    en: "Never install an APK sent by SMS/chat — that is how phones get taken over. Install apps only from Google Play / App Store, and check the developer name.",
    bn: "SMS/চ্যাটে পাঠানো APK কখনো ইনস্টল করবেন না — এভাবেই ফোন দখল হয়। অ্যাপ শুধু Google Play / App Store থেকে ইনস্টল করুন, ডেভেলপারের নাম যাচাই করুন।" },
  { re: /report|block|complain|রিপোর্ট|ব্লক/i,
    en: "Report the number/message in the app (Messenger/WhatsApp: long-press → Report), block the sender, and warn your family group. You can copy a LinkShield report from this page to share.",
    bn: "অ্যাপে নম্বর/মেসেজ রিপোর্ট করুন (Messenger/WhatsApp: চেপে ধরে → Report), প্রেরককে ব্লক করুন, পরিবারের গ্রুপে সতর্ক করুন। এই পেজ থেকে LinkShield রিপোর্ট কপি করে শেয়ার করতে পারেন।" },
  { re: /base64|decode|encode|ডিকোড/i,
    en: "Use the Decode toolkit on this page for Base64, hex, URL, ROT13, JWT and SHA-256. Remember: encoding is not encryption — anyone can decode it.",
    bn: "Base64, hex, URL, ROT13, JWT ও SHA-256-এর জন্য এই পেজের ডিকোড টুলকিট ব্যবহার করুন। মনে রাখুন: এনকোডিং মানে এনক্রিপশন নয় — যে কেউ ডিকোড করতে পারে।" },
  { re: /who (made|built)|your name|কে বানিয়েছে|তোমার নাম/i,
    en: "I am the Shield Assistant inside LinkShield BD, built by Abu Sufian (CSE, UIU). I run fully on your device — no data is sent anywhere.",
    bn: "আমি LinkShield BD-এর শিল্ড সহকারী, তৈরি করেছেন Abu Sufian (CSE, UIU)। আমি পুরোপুরি আপনার ডিভাইসেই চলি — কোনো তথ্য কোথাও পাঠানো হয় না।" },
  { re: /thank|ধন্যবাদ|shukriya/i,
    en: "You are welcome. Stay safe — check a link before you tap.",
    bn: "স্বাগতম। নিরাপদ থাকুন — ট্যাপ করার আগে লিংক যাচাই করুন।" },
  { re: /help|what can you|কী করতে পারো|সাহায্য/i,
    en: "I can: 1) check any link you paste, 2) explain OTP/PIN safety, 3) spot fake bKash/Nagad links, 4) help with passwords, QR codes and scholarship scams. Try pasting a link.",
    bn: "আমি পারি: ১) বসানো যেকোনো লিংক যাচাই, ২) OTP/PIN নিরাপত্তা বোঝানো, ৩) ভুয়া bKash/Nagad লিংক ধরা, ৪) পাসওয়ার্ড, QR ও স্কলারশিপ প্রতারণায় সাহায্য। একটি লিংক বসিয়ে দেখুন।" }
];

function chatReply(text, lang) {
  const bn = lang === "bn";
  const input = String(text || "").trim();
  if (!input) return bn ? "কিছু লিখুন, অথবা একটি লিংক বসান।" : "Type something, or paste a link.";
  const links = extractUrls(input);
  if (links.length) {
    const lines = links.slice(0, 3).map(u => {
      const r = checkUrl(u);
      const top = (bn ? r.reasonsBn : r.reasons).slice(0, 2).map(x => "• " + x).join("\n");
      return (bn ? "🔗 " : "🔗 ") + u + "\n" +
        (bn ? r.levelBn : r.level) + " — " + r.score + "/100" + (top ? "\n" + top : "");
    });
    const worst = Math.max(...links.map(u => checkUrl(u).score));
    const advice = worst >= 60
      ? (bn ? "⛔ এই লিংক খুলবেন না, PIN/OTP দেবেন না।" : "⛔ Do not open this link and never enter your PIN/OTP.")
      : worst >= 30
        ? (bn ? "⚠️ সাবধান — অফিসিয়াল অ্যাপ/সাইট থেকে নিজে যাচাই করুন।" : "⚠️ Be careful — verify yourself from the official app/site.")
        : (bn ? "✅ বড় কোনো ঝুঁকির লক্ষণ পাইনি, তবু প্রেরক যাচাই করুন।" : "✅ No big warning signs found, still verify the sender.");
    return lines.join("\n\n") + "\n\n" + advice;
  }
  for (const intent of CHAT_INTENTS) {
    if (intent.re.test(input)) return bn ? intent.bn : intent.en;
  }
  return bn
    ? "ঠিক বুঝতে পারিনি। একটি লিংক বসালে আমি যাচাই করে দেব, অথবা OTP, bKash, পাসওয়ার্ড, QR নিয়ে জিজ্ঞেস করুন।"
    : "I did not quite get that. Paste a link and I will check it, or ask me about OTP, bKash, passwords or QR codes.";
}

// ---- Public anonymous usage totals (pure helpers, tested in Node) ----
// Counters live on Abacus (free, no key): anyone can read the totals,
// which is the point — they are shown to every visitor. We send NO
// name, account, device id, fingerprint, link or password: each request
// is just "+1" for opens / first-time browsers / active minutes.
// Honest limits: "users" = first-time browsers/devices (approx. people),
// counters are public so anyone could inflate them, and the counter
// service necessarily sees the request IP like any website does.
const STATS_NS = "abusufian777-linkshield-bd-2026";
const STATS_KEYS = { users: "users", opens: "opens", minutes: "minutes" };
function statsUrl(action, key) {
  return "https://abacus.jasoncameron.dev/" + action + "/" +
    encodeURIComponent(STATS_NS) + "/" + encodeURIComponent(key);
}
function shouldCountStats(o) {
  o = o || {};
  if (o.optedOut || o.doNotTrack || o.globalPrivacyControl) return false;
  return o.protocol === "https:" || o.protocol === "http:";
}
function formatUsageHours(minutes) {
  const m = Math.max(0, Number(minutes) || 0);
  if (m < 60) return (Math.round(m * 10) / 10).toString().replace(/\.0$/, "") + " min";
  const h = m / 60;
  return (h >= 100 ? Math.round(h) : Math.round(h * 10) / 10)
    .toString().replace(/\.0$/, "") + " h";
}

// ---- browser UI (skipped when running tests in Node) ----
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    remove(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  const I18N = {
    en: { langBtn: "বাংলা", tagline: "Safety toolkit", heroKicker: "Phishing · Scam SMS · Bulk check · Passwords · QR",
      heroA: "Check a link", heroB: "before", heroC: "you tap.",
      lede: "Made for students who keep getting “free bonus” and “scholarship” links on Messenger and WhatsApp. Paste the link here first — ten seconds can save your account.",
      pill1: "7 tools · 1 page", pill2: "Fake bKash / Nagad detector", pill3: "Bangla + English", pill4: "Works offline",
      note: "▸ Links and passwords never leave your device. Only anonymous totals are counted.",
      t1tag: "Phishing checker", t1h: "Is this link safe?",
      t1p: "Paste a suspicious link, try a scam example, or scan a QR code image. We look for fake brands, look-alike spellings, shortened links, app downloads and other scam tricks.",
      urlPh: "e.g. bkash-bonus-free.example/claim", check: "Check link →",
      examples: "Try a scam example:", ex1: "Fake bKash bonus", ex2: "Fake scholarship", ex3: "Shortened link", ex4: "Real bKash",
      qr: "Check a QR code image", qrNote: "Upload or paste a QR screenshot. The link inside is checked before you open it. (Chrome / Edge)",
      copyReport: "Copy report", shareReport: "Share report", copied: "Copied ✓",
      shareApp: "↗ Share", linkCopied: "Link copied ✓",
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
      footerA: "Built by",
      footerC: "· CSE, United International University, Dhaka",
      footerProfile: "GitHub profile ↗", footerRepo: "Project repository ↗",
      footerB: "Open source · MIT license", risk: "risk score", entropy: "about {n} bits of entropy",
      qrNone: "No QR code found in that image.", qrUnsupported: "This browser cannot read QR images. Try Chrome on Android.",
      skip: "Skip to the link checker", theme: "☀ Calm", themeDark: "🌙 Dark",
      downloadApp: "⬇ Download APK", installApp: "⬇ Install app", openApp: "✓ Open app", downloadAgain: "APK did not download? Show button again",
      installedTitle: "Already installed ✓",
      installedIntro: "LinkShield BD is already installed on this device — no need to install again. Tap the LinkShield icon on your home screen or in your app list to open it.",
      installReset: "Not installed? Show the button again",
      installTitle: "Install LinkShield BD",
      installIntro: "Works on Android, iPhone, Windows, Mac and Linux. No app store, no zip file.",
      installAndroid: "Tap ⬇ Download APK at the top, open the downloaded file, and allow install from this source once.",
      installIos: "Open in Safari → Share → Add to Home Screen → Add.",
      installDesktop: "In Chrome or Edge, click the install icon in the address bar, or menu → Install LinkShield BD.",
      installOfflineB: "After download:",
      installOffline: "Once the APK is downloaded or the app is installed, the top download button disappears — no need to download twice.",
      installClose: "Got it", downloading: "Preparing…",
      updateReady: "✨ A new version of LinkShield BD is ready.", updateNow: "Update now", updateLater: "Later",
      checkUpdate: "↻ Check for updates", checkingUpdate: "Checking…",
      updateLatest: "✓ You are on the latest version (v{v}).",
      updateFound: "✨ New version found — tap Update now.",
      updateNoNet: "No internet — connect and try again. The app still works offline.",
      updateFileNote: "This is an older offline copy (v{v}). For the newest version, open the live site or the installed app.",
      updateUnsupported: "Updates need the live site in a browser. You are on v{v}.",
      downloadReport: "Download .txt",
      domainAgeNote: "Note: domain age and owner cannot be checked offline — a brand-new domain is a classic scam sign, so verify the sender too.",
      shortcutHint: "Shortcuts:", shortcutCheck: "link box", shortcutMsg: "message analyzer", shortcutLang: "language",
      tMsgTag: "Scam message + bulk check", tMsgH: "Paste the whole SMS",
      tMsgP: "Got a suspicious SMS, Messenger or WhatsApp text? Paste the full message. We extract every link, check each one, and look for pressure tricks — urgency, prize bait, PIN/OTP requests and impersonation.",
      msgPh: "e.g. Congratulations! You won 5000 taka bonus. Claim now: bkash-bonus-free.example/claim — enter your PIN",
      analyzeMsg: "Analyze message →", msgExample: "Try a scam SMS",
      bulkH: "Bulk link check (one link per line, up to 20)",
      bulkPh: "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ",
      bulkBtn: "Check all links →", linksFound: "links found in the message",
      bulkSummary: "{n} links · high risk {h} · be careful {w} · looks okay {o}",
      noLinks: "No links found. Paste one link per line.",
      chatTitle: "Shield Assistant", chatSub: "Ask, or paste a link to check it",
      chatPh: "Paste a link or ask a question…", chatSend: "Send",
      chatOpen: "Chat with Shield Assistant", chatClose: "Close chat",
      chatHello: "Hello! Paste any suspicious link here and I will check it. Or tap a question below.",
      chipLink: "Check a link", chipOtp: "OTP safety", chipBkash: "Fake bKash?",
      chipPw: "Strong password", chipQr: "QR safety",
      statsTag: "Community totals · public", statsH: "Used by people like you",
      statsP: "Everyone sees the same three totals. No name, account, device ID or fingerprint is sent — just +1 counts. \u201CUsers\u201D means first-time browsers/devices, so it is approximate.",
      statsUsers: "total users (approx.)", statsOpens: "total opens", statsHours: "total time used",
      statsLoading: "Loading totals\u2026", statsOffline: "Totals need internet — the tools still work offline.",
      },
    bn: { langBtn: "English", tagline: "নিরাপত্তা টুলকিট", heroKicker: "ফিশিং · পাসওয়ার্ড · এনকোডিং · QR",
      heroA: "লিংক যাচাই করুন", heroB: "ট্যাপ করার", heroC: "আগেই।",
      lede: "Messenger আর WhatsApp-এ যারা বারবার “ফ্রি বোনাস” আর “স্কলারশিপ” লিংক পান, তাদের জন্য। আগে লিংকটি এখানে বসান — দশ সেকেন্ডেই অ্যাকাউন্ট বাঁচতে পারে।",
      pill1: "৭টি টুল · ১ পেজ", pill2: "ভুয়া bKash / Nagad শনাক্তকারী", pill3: "বাংলা + English", pill4: "অফলাইনে চলে",
      note: "▸ লিংক ও পাসওয়ার্ড আপনার ডিভাইস ছেড়ে যায় না। শুধু নামহীন মোট সংখ্যা গোনা হয়।",
      t1tag: "ফিশিং যাচাই", t1h: "এই লিংক কি নিরাপদ?",
      t1p: "সন্দেহজনক লিংক বসান, প্রতারণার উদাহরণ দেখুন, অথবা QR কোডের ছবি যাচাই করুন। ভুয়া ব্র্যান্ড, নকল বানান, ছোট লিংক, অ্যাপ ডাউনলোডসহ নানা কৌশল খোঁজা হয়।",
      urlPh: "যেমন bkash-bonus-free.example/claim", check: "লিংক যাচাই →",
      examples: "প্রতারণার উদাহরণ দেখুন:", ex1: "ভুয়া bKash বোনাস", ex2: "ভুয়া স্কলারশিপ", ex3: "ছোট করা লিংক", ex4: "আসল bKash",
      qr: "QR কোডের ছবি যাচাই", qrNote: "QR স্ক্রিনশট আপলোড বা পেস্ট করুন। ভেতরের লিংক খোলার আগেই যাচাই হবে। (Chrome / Edge)",
      copyReport: "রিপোর্ট কপি", shareReport: "রিপোর্ট শেয়ার", copied: "কপি হয়েছে ✓",
      shareApp: "↗ শেয়ার করুন", linkCopied: "লিংক কপি হয়েছে ✓",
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
      footerA: "তৈরি করেছেন",
      footerC: "· CSE, United International University, Dhaka",
      footerProfile: "GitHub প্রোফাইল ↗", footerRepo: "প্রজেক্ট রিপোজিটরি ↗",
      footerB: "ওপেন সোর্স · MIT লাইসেন্স", risk: "ঝুঁকির স্কোর", entropy: "প্রায় {n} বিট এনট্রপি",
      qrNone: "ওই ছবিতে QR কোড পাওয়া যায়নি।", qrUnsupported: "এই ব্রাউজার QR ছবি পড়তে পারে না। Android-এ Chrome ব্যবহার করুন।",
      skip: "লিংক যাচাইয়ে যান", theme: "☀ হালকা", themeDark: "🌙 গাঢ়",
      downloadApp: "⬇ APK ডাউনলোড", installApp: "⬇ অ্যাপ ইনস্টল", openApp: "✓ অ্যাপ খুলুন", downloadAgain: "APK ডাউনলোড হয়নি? বোতাম আবার দেখান",
      installedTitle: "ইতিমধ্যে ইনস্টল করা আছে ✓",
      installedIntro: "LinkShield BD এই ডিভাইসে ইতিমধ্যে ইনস্টল করা আছে — আবার ইনস্টল করার দরকার নেই। হোম স্ক্রিন বা অ্যাপের তালিকায় LinkShield আইকনে ট্যাপ করে খুলুন।",
      installReset: "ইনস্টল করা নেই? বোতাম আবার দেখান",
      installTitle: "LinkShield BD ইনস্টল করুন",
      installIntro: "Android, iPhone, Windows, Mac ও Linux — সবখানে চলে। অ্যাপ স্টোর লাগবে না, zip ফাইলও না।",
      installAndroid: "উপরে ⬇ APK ডাউনলোড চাপুন, ডাউনলোড হওয়া ফাইল খুলুন, একবার এই source থেকে install allow করুন।",
      installIos: "Safari-তে খুলুন → Share → Add to Home Screen → Add।",
      installDesktop: "Chrome বা Edge-এ address bar-এর install আইকনে ক্লিক করুন, অথবা menu → Install LinkShield BD।",
      installOfflineB: "ডাউনলোডের পর:",
      installOffline: "APK ডাউনলোড বা অ্যাপ ইনস্টল হয়ে গেলে উপরের ডাউনলোড বোতাম চলে যাবে — দুইবার ডাউনলোড লাগবে না।",
      installClose: "বুঝেছি", downloading: "তৈরি হচ্ছে…",
      updateReady: "✨ LinkShield BD-এর নতুন সংস্করণ তৈরি।", updateNow: "এখন আপডেট করুন", updateLater: "পরে",
      checkUpdate: "↻ আপডেট যাচাই করুন", checkingUpdate: "যাচাই হচ্ছে…",
      updateLatest: "✓ আপনি সর্বশেষ সংস্করণেই আছেন (v{v})।",
      updateFound: "✨ নতুন সংস্করণ পাওয়া গেছে — এখন আপডেট করুন চাপুন।",
      updateNoNet: "ইন্টারনেট নেই — সংযোগ দিয়ে আবার চেষ্টা করুন। অ্যাপ অফলাইনেও চলবে।",
      updateFileNote: "এটি পুরনো অফলাইন কপি (v{v})। নতুন সংস্করণের জন্য লাইভ সাইট বা ইনস্টল করা অ্যাপ খুলুন।",
      updateUnsupported: "আপডেটের জন্য ব্রাউজারে লাইভ সাইট লাগবে। আপনার সংস্করণ v{v}।",
      downloadReport: ".txt ডাউনলোড",
      domainAgeNote: "নোট: ডোমেইনের বয়স ও মালিক অফলাইনে যাচাই করা যায় না — একদম নতুন ডোমেইন প্রতারণার চিরায়ত লক্ষণ, তাই প্রেরকও যাচাই করুন।",
      shortcutHint: "শর্টকাট:", shortcutCheck: "লিংক বক্স", shortcutMsg: "মেসেজ বিশ্লেষণ", shortcutLang: "ভাষা",
      tMsgTag: "প্রতারণার মেসেজ + বাল্ক যাচাই", tMsgH: "পুরো SMS বসান",
      tMsgP: "সন্দেহজনক SMS, Messenger বা WhatsApp মেসেজ পেয়েছেন? পুরো মেসেজ বসান। সব লিংক বের করে প্রতিটি যাচাই করা হবে, আর তাড়াহুড়া, পুরস্কারের লোভ, PIN/OTP চাওয়া ও ভুয়া পরিচয়ের কৌশল খোঁজা হবে।",
      msgPh: "যেমন অভিনন্দন! আপনি ৫০০০ টাকা বোনাস জিতেছেন। এখনই দাবি করুন: bkash-bonus-free.example/claim — PIN দিন",
      analyzeMsg: "মেসেজ বিশ্লেষণ →", msgExample: "প্রতারণার SMS দেখুন",
      bulkH: "বাল্ক লিংক যাচাই (প্রতি লাইনে একটি, সর্বোচ্চ ২০টি)",
      bulkPh: "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ",
      bulkBtn: "সব লিংক যাচাই →", linksFound: "টি লিংক মেসেজে পাওয়া গেছে",
      bulkSummary: "{n}টি লিংক · বেশি ঝুঁকি {h} · সাবধান {w} · ঠিক আছে {o}",
      noLinks: "কোনো লিংক পাওয়া যায়নি। প্রতি লাইনে একটি লিংক বসান।",
      chatTitle: "শিল্ড সহকারী", chatSub: "জিজ্ঞেস করুন, অথবা যাচাই করতে লিংক বসান",
      chatPh: "লিংক বসান বা প্রশ্ন লিখুন…", chatSend: "পাঠান",
      chatOpen: "শিল্ড সহকারীর সাথে চ্যাট", chatClose: "চ্যাট বন্ধ করুন",
      chatHello: "হ্যালো! সন্দেহজনক লিংক এখানে বসান, আমি যাচাই করে দেব। অথবা নিচের প্রশ্নে ট্যাপ করুন।",
      chipLink: "লিংক যাচাই", chipOtp: "OTP নিরাপত্তা", chipBkash: "ভুয়া bKash?",
      chipPw: "শক্তিশালী পাসওয়ার্ড", chipQr: "QR নিরাপত্তা",
      statsTag: "সবার মোট ব্যবহার · প্রকাশ্য", statsH: "আপনার মতো মানুষের ব্যবহার",
      statsP: "সবাই একই তিনটি মোট সংখ্যা দেখেন। নাম, অ্যাকাউন্ট, ডিভাইস আইডি বা ফিঙ্গারপ্রিন্ট পাঠানো হয় না — শুধু +১ গোনা হয়। \u201Cব্যবহারকারী\u201D মানে প্রথমবারের ব্রাউজার/ডিভাইস, তাই সংখ্যাটি আনুমানিক।",
      statsUsers: "মোট ব্যবহারকারী (আনুমানিক)", statsOpens: "মোট খোলা হয়েছে", statsHours: "মোট ব্যবহারের সময়",
      statsLoading: "মোট সংখ্যা লোড হচ্ছে\u2026", statsOffline: "মোট সংখ্যার জন্য ইন্টারনেট লাগবে — টুল অফলাইনেও চলবে।",
      }
  };

  let lang = store.get("linkshield-lang", "en") === "bn" ? "bn" : "en";
  let lastCheck = null; // {input, result}
  let lastMsg = null, lastBulk = null;
  const t = k => (I18N[lang][k] || I18N.en[k] || k);

  function applyLang() {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $("langBtn").textContent = t("langBtn");
    $("langBtn").setAttribute("aria-pressed", lang === "bn" ? "true" : "false");
    $("pwToggle").textContent = $("pwInput").type === "password" ? t("show") : t("hide");
    if (lastCheck) renderResult(lastCheck.input, lastCheck.result);
    if (lastMsg) renderMsg();
    if (lastBulk) renderBulk();
    $("themeBtn").textContent = document.body.classList.contains("light") ? t("themeDark") : t("theme");
    renderHistory();
    renderChatStatic();
    if (typeof renderInstallBtn === "function") renderInstallBtn();
    if (typeof renderUpdateUI === "function") renderUpdateUI();
    if (typeof renderStats === "function") renderStats();
  }
  $("langBtn").onclick = () => { lang = lang === "bn" ? "en" : "bn"; store.set("linkshield-lang", lang); applyLang(); };

  // ---- Updates + install + single-file offline download ----
  // How updates reach the installed app: a new release ships a new
  // sw.js (bumped VERSION/CACHE). The browser notices on open, on
  // returning to the tab, when back online, every 30 minutes, or when
  // "Check for updates" is tapped. The new worker then waits, we show
  // the update banner, and only the user's tap swaps + reloads — code
  // never changes under someone mid-typing. Skipped on file:// (the
  // downloaded single file updates by downloading it again).
  let swReg = null, waitingWorker = null, updateAccepted = false;
  let updateStatusKey = null; // i18n key, re-rendered on language switch
  function renderUpdateUI() {
    const v = $("appVersion");
    if (v) v.textContent = "LinkShield BD v" + APP_VERSION;
    const bt = $("updateBannerText");
    if (bt) bt.textContent = t("updateReady");
    const st = $("updateStatus");
    if (st) st.textContent = updateStatusKey
      ? t(updateStatusKey).replace("{v}", APP_VERSION) : "";
  }
  function setUpdateStatus(key) { updateStatusKey = key; renderUpdateUI(); }
  function showUpdateBanner(worker) {
    if (worker) waitingWorker = worker;
    const b = $("updateBanner");
    if (b) b.hidden = false;
    renderUpdateUI();
  }
  function watchInstalling(worker) {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      // "installed" + an existing controller = an update is waiting.
      // (First install has no controller and needs no banner.)
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        showUpdateBanner(worker);
        setUpdateStatus("updateFound");
      }
    });
  }
  function checkForUpdates(manual) {
    if (!swReg) {
      if (manual) setUpdateStatus(location.protocol === "file:"
        ? "updateFileNote" : "updateUnsupported");
      return Promise.resolve(false);
    }
    if (manual && navigator.onLine === false) {
      setUpdateStatus("updateNoNet");
      return Promise.resolve(false);
    }
    if (manual) setUpdateStatus("checkingUpdate");
    return swReg.update().then(() => {
      if (swReg.waiting && navigator.serviceWorker.controller) {
        showUpdateBanner(swReg.waiting);
        if (manual) setUpdateStatus("updateFound");
        return true;
      }
      if (swReg.installing) { watchInstalling(swReg.installing); return true; }
      if (manual) setUpdateStatus("updateLatest");
      return false;
    }).catch(() => {
      if (manual) setUpdateStatus(navigator.onLine === false
        ? "updateNoNet" : "updateUnsupported");
      return false;
    });
  }
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) { hadController = true; return; } // first install
      if (updateAccepted) { location.reload(); return; }
      // Another tab accepted the update: offer a reload, don't force it.
      waitingWorker = null;
      showUpdateBanner(null);
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
        .then(reg => {
          swReg = reg;
          if (reg.waiting && navigator.serviceWorker.controller)
            showUpdateBanner(reg.waiting);
          reg.addEventListener("updatefound", () => watchInstalling(reg.installing));
          checkForUpdates(false);
        }).catch(() => {});
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkForUpdates(false);
    });
    window.addEventListener("online", () => checkForUpdates(false));
    setInterval(() => checkForUpdates(false), 30 * 60 * 1000);
  }
  $("updateNowBtn").onclick = () => {
    updateAccepted = true;
    if (waitingWorker) waitingWorker.postMessage({ type: "SKIP_WAITING" });
    else location.reload(); // already active (other tab) or no worker
    // Safety net if controllerchange never fires.
    setTimeout(() => location.reload(), 2500);
  };
  $("updateLaterBtn").onclick = () => { $("updateBanner").hidden = true; };
  $("checkUpdateBtn").onclick = () => checkForUpdates(true);
  renderUpdateUI();
  let installPrompt = null;
  // ONE top download option only. Android gets the real APK from the
  // GitHub Release; iPhone/desktop get the PWA install flow from the
  // same single button. Once downloaded or installed, it disappears:
  // detected via standalone display-mode, the APK WebView user agent,
  // appinstalled / getInstalledRelatedApps, and localStorage memory
  // (a browser tab cannot otherwise know the APK finished downloading).
  const APK_URL = "https://github.com/AbuSufian777/linkshield-bd/releases/latest/download/LinkShield-BD.apk";
  let appInstalled = store.get("linkshield-installed", false) === true;
  let apkDownloaded = store.get("linkshield-apk-downloaded", false) === true;
  const ua = navigator.userAgent || "";
  const standaloneMq = window.matchMedia ? window.matchMedia("(display-mode: standalone)") : null;
  function isStandalone() {
    return !!((standaloneMq && standaloneMq.matches) ||
      (window.matchMedia && window.matchMedia("(display-mode: fullscreen)").matches) ||
      navigator.standalone === true); // iPhone home-screen app
  }
  function isAndroidApp() {
    // Our APK sets a LinkShieldBD-Android UA suffix; older APKs are
    // still recognisable as an Android WebView ("; wv)").
    return /LinkShieldBD-Android|com\.abusufian\.linkshield/i.test(ua) ||
      (/Android/i.test(ua) && /;\s*wv\)/i.test(ua));
  }
  function isAndroid() { return /Android/i.test(ua); }
  function shouldHideDownload() {
    return isStandalone() || isAndroidApp() || appInstalled || apkDownloaded;
  }
  function renderDownloadBtn() {
    const btn = $("downloadAppBtn");
    if (!btn) return;
    btn.hidden = shouldHideDownload();
    if (!btn.hidden) {
      btn.textContent = isAndroid() ? t("downloadApp") : t("installApp");
      btn.href = isAndroid() ? APK_URL : "#install";
      btn.setAttribute("aria-label", btn.textContent);
    }
    // Tiny footer recovery only (not a second top option): if the
    // download was cancelled/failed, parents can bring the button back.
    const reset = $("downloadResetBtn");
    if (reset) reset.hidden = !(apkDownloaded && !isStandalone() && !isAndroidApp());
  }
  function renderInstallBtn() { renderDownloadBtn(); } // language switch hook
  function markInstalled() {
    appInstalled = true;
    store.set("linkshield-installed", true);
    renderDownloadBtn();
  }
  function clearInstalled() {
    appInstalled = false;
    store.remove("linkshield-installed");
    renderDownloadBtn();
  }
  async function checkInstalledRelated() {
    if (!navigator.getInstalledRelatedApps) return;
    try {
      const apps = await navigator.getInstalledRelatedApps();
      if (apps && apps.length) markInstalled();
    } catch (e) { /* not supported here */ }
  }
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    installPrompt = e;
    // Browser offers install only when NOT installed: flag may be stale.
    // (The APK-downloaded flag is separate and stays.)
    if (appInstalled && !isStandalone()) clearInstalled();
    else renderDownloadBtn();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    markInstalled();
    const d = $("installDialog");
    if (d && d.open && d.close) d.close();
  });
  if (standaloneMq) {
    const onMode = () => { if (isStandalone()) markInstalled(); else renderDownloadBtn(); };
    if (standaloneMq.addEventListener) standaloneMq.addEventListener("change", onMode);
    else if (standaloneMq.addListener) standaloneMq.addListener(onMode);
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) { renderDownloadBtn(); checkInstalledRelated(); }
  });
  window.addEventListener("pageshow", () => { renderDownloadBtn(); checkInstalledRelated(); });
  function showInstallHelp() {
    const dlg = $("installDialog");
    $("installTitle").textContent = appInstalled ? t("installedTitle") : t("installTitle");
    $("installIntro").textContent = appInstalled ? t("installedIntro") : t("installIntro");
    $("installSteps").hidden = appInstalled;
    $("installReset").hidden = !appInstalled;
    if (dlg && typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); }
    else if (dlg) dlg.setAttribute("open", "");
  }
  $("installClose").onclick = () => { const d = $("installDialog"); if (d.close) d.close(); else d.removeAttribute("open"); };
  $("installReset").onclick = () => {
    clearInstalled();
    const d = $("installDialog");
    if (d.close) d.close(); else d.removeAttribute("open");
  };
  $("downloadResetBtn").onclick = () => {
    apkDownloaded = false;
    store.remove("linkshield-apk-downloaded");
    renderDownloadBtn();
  };
  $("downloadAppBtn").onclick = async e => {
    if (isAndroid()) {
      // Let the anchor download the APK from the Release, remember it,
      // then hide the top option so it is never offered twice.
      apkDownloaded = true;
      store.set("linkshield-apk-downloaded", true);
      setTimeout(renderDownloadBtn, 700);
      return;
    }
    e.preventDefault(); // iPhone/desktop: same one button installs the PWA
    if (installPrompt) {
      installPrompt.prompt();
      let choice = null;
      try { choice = await installPrompt.userChoice; } catch (e2) {}
      installPrompt = null;
      if (choice && choice.outcome === "accepted") markInstalled();
      else renderDownloadBtn();
    } else {
      showInstallHelp();
    }
  };
  if (isStandalone() || isAndroidApp()) markInstalled(); else renderDownloadBtn();
  checkInstalledRelated();

  function renderResult(input, r) {
    const bn = lang === "bn";
    const cls = r.score >= 60 ? "bad" : r.score >= 30 ? "warn" : "good";
    $("urlResult").innerHTML =
      `<p class="verdict ${cls}"><b>${esc(bn ? r.levelBn : r.level)}</b> - ${esc(t("risk"))} ${r.score}/100</p>` +
      `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.score}" aria-label="${esc(t("risk"))}">` +
      `<div class="riskfill ${cls}" style="width:${r.score}%"></div></div>` +
      "<ul>" + (bn ? r.reasonsBn : r.reasons).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>" + (r.anatomy ? `<p class="anatomy">${esc(r.defanged)}<br>${esc(r.anatomy.scheme)} · ${esc(r.anatomy.host)} · ${esc(r.anatomy.path)} · ${bn?"আত্মবিশ্বাস":"Confidence"}: ${esc(r.confidence)}</p>` : "");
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

  async function copyText(text, btn, doneKey) {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    if (btn) { const old = btn.textContent; btn.textContent = t(doneKey || "copied");
      setTimeout(() => { btn.textContent = old; }, 1600); }
  }
  $("copyReportBtn").onclick = e => lastCheck &&
    copyText(buildReport(lastCheck.input, lastCheck.result, lang), e.currentTarget);
  // Share LinkShield itself: phone share sheet (Messenger/WhatsApp/…)
  // where available; otherwise copy the link so it can be pasted.
  async function shareApp(btn) {
    const payload = buildSharePayload(lang);
    if (navigator.share) {
      try { await navigator.share(payload); return; }
      catch (err) {
        if (err && err.name === "AbortError") return; // user closed sheet
      }
    }
    copyText(payload.text + "\n" + payload.url, btn, "linkCopied");
  }
  $("shareAppBtnTop").onclick = e => shareApp(e.currentTarget);
  $("shareAppBtnFooter").onclick = e => shareApp(e.currentTarget);
  $("shareReportBtn").onclick = async e => {
    if (!lastCheck) return;
    const text = buildReport(lastCheck.input, lastCheck.result, lang);
    if (navigator.share) { try { await navigator.share({ title: "LinkShield BD", text }); } catch (err) {} }
    else copyText(text, e.currentTarget);
  };

  function downloadText(name, text) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  $("downloadReportBtn").onclick = () => lastCheck &&
    downloadText("linkshield-report.txt", buildReport(lastCheck.input, lastCheck.result, lang));

  // ---- scam message analyzer + bulk check ----
  function verdictHtml(score, level, levelBn, reasons, reasonsBn) {
    const bn = lang === "bn";
    const cls = score >= 60 ? "bad" : score >= 30 ? "warn" : "good";
    return `<p class="verdict ${cls}"><b>${esc(bn ? levelBn : level)}</b> - ${esc(t("risk"))} ${score}/100</p>` +
      `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}">` +
      `<div class="riskfill ${cls}" style="width:${score}%"></div></div>` +
      "<ul>" + (bn ? reasonsBn : reasons).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
  }
  function linkListHtml(items) {
    return `<ul class="bulklist">` + items.map(i =>
      `<li><button type="button" class="bulkitem" data-url="${esc(i.url)}">` +
      `<span class="histScore ${i.result.score >= 60 ? "bad" : i.result.score >= 30 ? "warn" : "good"}">${i.result.score}</span>` +
      `<span class="histUrl">${esc(i.url)}</span></button></li>`).join("") + "</ul>";
  }
  function wireLinkList(box) {
    box.querySelectorAll(".bulkitem").forEach(b => b.onclick = () => {
      $("urlInput").value = b.dataset.url; runCheck();
      $("checker").scrollIntoView({ behavior: "smooth" });
    });
  }
  function renderMsg() {
    const r = lastMsg.result;
    $("msgResult").innerHTML = verdictHtml(r.score, r.level, r.levelBn, r.reasons, r.reasonsBn) +
      (r.links.length ? `<p class="note" style="margin-top:12px">${r.links.length} ${esc(t("linksFound"))}</p>` + linkListHtml(r.links) : "");
    wireLinkList($("msgResult"));
    $("downloadMsgBtn").hidden = false;
  }
  function runMsg() {
    const text = $("msgInput").value.trim();
    if (!text) { $("msgInput").focus(); return; }
    lastMsg = { text, result: analyzeMessage(text) };
    renderMsg();
  }
  $("msgBtn").onclick = runMsg;
  $("msgExampleBtn").onclick = () => {
    $("msgInput").value = "Congratulations! You won 5000 taka bKash bonus. Claim now, today only: bkash-bonus-free.example/claim and enter your PIN to verify.";
    runMsg();
  };
  $("downloadMsgBtn").onclick = () => lastMsg &&
    downloadText("linkshield-message-report.txt", buildMessageReport(lastMsg.text, lastMsg.result, lang));

  function renderBulk() {
    const b = lastBulk;
    $("bulkResult").innerHTML = b.items.length
      ? `<p class="note">${esc(t("bulkSummary").replace("{n}", b.items.length)
          .replace("{h}", b.high).replace("{w}", b.warn).replace("{o}", b.ok))}</p>` + linkListHtml(b.items)
      : `<p class="note">${esc(t("noLinks"))}</p>`;
    wireLinkList($("bulkResult"));
    $("downloadBulkBtn").hidden = !b.items.length;
  }
  $("bulkBtn").onclick = () => { lastBulk = checkBulk($("bulkInput").value); renderBulk(); };
  $("downloadBulkBtn").onclick = () => lastBulk &&
    downloadText("linkshield-bulk-report.txt", buildBulkReport(lastBulk, lang));

  // ---- theme + keyboard shortcuts ----
  if (store.get("linkshield-theme", "dark") === "light") document.body.classList.add("light");
  $("themeBtn").onclick = () => {
    const light = document.body.classList.toggle("light");
    store.set("linkshield-theme", light ? "light" : "dark");
    $("themeBtn").setAttribute("aria-pressed", light ? "true" : "false");
    $("themeBtn").textContent = light ? t("themeDark") : t("theme");
  };
  document.addEventListener("keydown", e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); $("urlInput").focus(); $("checker").scrollIntoView({ behavior: "smooth" }); }
    else if (e.altKey && e.key.toLowerCase() === "m") { e.preventDefault(); $("msgInput").focus(); $("messageCard").scrollIntoView({ behavior: "smooth" }); }
    else if (e.altKey && e.key.toLowerCase() === "l") { e.preventDefault(); $("langBtn").click(); }
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && document.activeElement === $("msgInput")) runMsg();
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && document.activeElement === $("bulkInput")) $("bulkBtn").click();
  });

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


  // ---- Shield Assistant chatbot UI (rule-based, on-device) ----
  let chatOpened = false;
  const CHAT_CHIPS = [
    ["chipLink", "bkash-bonus-free.example/claim"],
    ["chipOtp", "OTP safety"],
    ["chipBkash", "Is this bKash link real?"],
    ["chipPw", "How to make a strong password?"],
    ["chipQr", "QR code safety"]
  ];
  function renderChatStatic() {
    $("chatFab").setAttribute("aria-label", t("chatOpen"));
    $("chatClose").setAttribute("aria-label", t("chatClose"));
    $("chatChips").innerHTML = CHAT_CHIPS.map((c, i) =>
      `<button type="button" class="chat-chip" data-chip="${i}">${esc(t(c[0]))}</button>`).join("");
    $("chatChips").querySelectorAll(".chat-chip").forEach(b => {
      b.onclick = () => sendChat(CHAT_CHIPS[Number(b.dataset.chip)][1]);
    });
  }
  function addChatMsg(text, who) {
    const div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.innerHTML = esc(text).replace(/\n/g, "<br>");
    $("chatMsgs").appendChild(div);
    $("chatMsgs").scrollTop = $("chatMsgs").scrollHeight;
    return div;
  }
  function sendChat(text) {
    const msg = String(text || "").trim();
    if (!msg) return;
    addChatMsg(msg, "me");
    $("chatInput").value = "";
    const typing = addChatMsg("…", "bot typing");
    setTimeout(() => {
      typing.remove();
      addChatMsg(chatReply(msg, lang), "bot");
    }, 350);
  }
  function toggleChat(open) {
    const panel = $("chatPanel");
    panel.hidden = !open;
    $("chatFab").setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      if (!chatOpened) { chatOpened = true; addChatMsg(t("chatHello"), "bot"); }
      $("chatInput").focus();
    } else {
      $("chatFab").focus();
    }
  }
  $("chatFab").onclick = () => toggleChat($("chatPanel").hidden);
  $("chatClose").onclick = () => toggleChat(false);
  $("chatSend").onclick = () => sendChat($("chatInput").value);
  $("chatInput").addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); sendChat($("chatInput").value); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("chatPanel").hidden) toggleChat(false);
  });


  // ---- Public anonymous totals ----
  // Opens: +1 once per tab session. Users: +1 only the first time this
  // browser/device ever opens it (a local flag, never an ID sent out).
  // Time: +1 minute for each minute the app is actually visible.
  // No visible opt-out button (removed in v1.8.1): a previously stored
  // opt-out, Do Not Track and Global Privacy Control still stop counting.
  let statsTotals = store.get("linkshield-stats-cache", null);
  let statsOptedOut = store.get("linkshield-stats-optout", false) === true;
  let statsStatusKey = null;
  function statsAllowed() {
    return shouldCountStats({ optedOut: statsOptedOut,
      doNotTrack: navigator.doNotTrack === "1" || window.doNotTrack === "1",
      globalPrivacyControl: navigator.globalPrivacyControl === true,
      protocol: location.protocol });
  }
  function renderStats() {
    const fmt = n => (typeof n === "number" && isFinite(n))
      ? n.toLocaleString(lang === "bn" ? "bn-BD" : "en-US") : "—";
    if ($("statUsers")) $("statUsers").textContent = statsTotals ? fmt(statsTotals.users) : "—";
    if ($("statOpens")) $("statOpens").textContent = statsTotals ? fmt(statsTotals.opens) : "—";
    if ($("statHours")) $("statHours").textContent = statsTotals ? formatUsageHours(statsTotals.minutes) : "—";
    if ($("statsStatus")) $("statsStatus").textContent =
      statsStatusKey ? t(statsStatusKey) : "";
  }
  async function statsFetch(action, key) {
    const res = await fetch(statsUrl(action, key),
      { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
    if (res.status === 404) return 0; // counter not created yet
    if (!res.ok) throw new Error("stats " + res.status);
    const data = await res.json();
    return typeof data.value === "number" ? data.value : 0;
  }
  async function refreshStats() {
    if (!statsAllowed() && statsOptedOut) { renderStats(); return; }
    if (!/^https?:$/.test(location.protocol) || navigator.onLine === false) {
      statsStatusKey = statsTotals ? null : "statsOffline"; renderStats(); return;
    }
    try {
      const [users, opens, minutes] = await Promise.all([
        statsFetch("get", STATS_KEYS.users), statsFetch("get", STATS_KEYS.opens),
        statsFetch("get", STATS_KEYS.minutes)]);
      statsTotals = { users, opens, minutes };
      store.set("linkshield-stats-cache", statsTotals);
      statsStatusKey = null;
    } catch (e) { statsStatusKey = statsTotals ? null : "statsOffline"; }
    renderStats();
  }
  async function countStatsOpen() {
    if (!statsAllowed()) { refreshStats(); return; }
    try {
      const jobs = [];
      let countedOpen = false;
      try { countedOpen = sessionStorage.getItem("linkshield-open-counted") === "1"; } catch (e) {}
      if (!countedOpen) {
        jobs.push(statsFetch("hit", STATS_KEYS.opens));
        try { sessionStorage.setItem("linkshield-open-counted", "1"); } catch (e) {}
      }
      if (store.get("linkshield-counted-user", false) !== true) {
        jobs.push(statsFetch("hit", STATS_KEYS.users).then(v => {
          store.set("linkshield-counted-user", true); return v;
        }));
      }
      if (jobs.length) await Promise.all(jobs);
    } catch (e) { /* totals are a nice-to-have, never block the tools */ }
    refreshStats();
  }
  // One active minute at a time, only while visible. No heartbeat ID,
  // no timestamps sent — the counter just goes up by one.
  setInterval(() => {
    if (document.hidden || !statsAllowed() || navigator.onLine === false) return;
    statsFetch("hit", STATS_KEYS.minutes).then(v => {
      if (statsTotals) { statsTotals.minutes = v;
        store.set("linkshield-stats-cache", statsTotals); renderStats(); }
    }).catch(() => {});
  }, 60 * 1000);
  renderStats();
  countStatsOpen();

  applyLang();
}

if (typeof module !== "undefined") {
  module.exports = { checkUrl, checkPassword, makePassword, codecs, guessEncoding,
    buildReport, addHistory, APP_VERSION, entropyBits, editDistance, sha256Hex,
    extractUrls, analyzeMessage, checkBulk, buildBulkReport, buildMessageReport, chatReply,
    statsUrl, shouldCountStats, formatUsageHours, STATS_NS, STATS_KEYS,
    SITE_URL, buildSharePayload, defangUrl, urlAnatomy, confidenceFor };
}
