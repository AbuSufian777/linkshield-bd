// LinkShield BD detector - same checking logic as the website (app.js).
// Runs fully on this device. No link is sent anywhere.
const APP_VERSION = "2.3.1";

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
  telegram: ["telegram.org", "t.me", "telegram.me"], microsoft: ["microsoft.com", "office.com", "live.com", "outlook.com"],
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
  "shorten.asia", "surl.li", "dub.sh", "kutt.it", "yourls.org",
  "genqrco.de", "qrco.de", "qrfy.com", "me-qr.com", "qr.io", "qr1.be", "scan.page", "qr.page"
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

  // --- Telegram bot link intelligence ---
  // t.me / telegram.me / telegram.org are official. A bot username
  // (ending in "bot") alone is NOT a scam sign — most bots are legit.
  // What is dangerous: a bot/link asking for OTP, password or crypto
  // seed phrase, and fake Telegram look-alike domains. We cannot
  // verify a bot's owner offline; the verified badge inside the
  // Telegram app is the real check.
  const OFFICIAL_TELEGRAM_BOTS = ["botfather", "premiumbot", "botsupport",
    "stickers", "gif", "vid", "pic", "wiki", "imdb", "youtube", "music",
    "vote", "like", "bold", "bing", "foursquare", "coub", "weatherman"];
  const isTelegramHost = ["t.me", "telegram.me", "telegram.org"]
    .some(d => host === d || host.endsWith("." + d));
  const tgUser = (url.pathname.split("/").filter(Boolean)[0] || "")
    .replace(/^@/, "").toLowerCase();
  const isBotName = /bot$/.test(tgUser) && tgUser.length > 3;
  const tgText = safeDecode(url.pathname + " " + url.search).toLowerCase()
    .replace(/[_-]+/g, " ");
  const asksSecrets = /\b(otp|one time (?:code|password)|login code|verification code|password|passcode|seed phrase|mnemonic|private key|secret phrase|2fa code)\b/.test(tgText);
  if (isTelegramHost && asksSecrets) {
    score += 75; severe = true;
    add("This Telegram link asks for an OTP, password or crypto seed phrase. No real bot or Telegram staff ever needs those — never send them.",
        "এই Telegram লিংক OTP, পাসওয়ার্ড বা ক্রিপ্টো সিড ফ্রেজ চাইছে। আসল বট বা Telegram কর্মীর এগুলো কখনো লাগে না — কখনো পাঠাবেন না।");
  } else if (isTelegramHost && OFFICIAL_TELEGRAM_BOTS.includes(tgUser)) {
    add("Known official Telegram bot (@" + tgUser + ") on the official " + registrable + " domain.",
        "পরিচিত অফিসিয়াল Telegram বট (@" + tgUser + "), অফিসিয়াল " + registrable + " ডোমেইনে।");
  } else if (isTelegramHost && isBotName) {
    add("Telegram bot link (@" + tgUser + "). A bot name alone is not a scam sign, but the owner cannot be verified offline — check the verified badge and profile inside the Telegram app, and never send an OTP, password or seed phrase to a bot.",
        "Telegram বট লিংক (@" + tgUser + ")। শুধু বটের নাম প্রতারণার লক্ষণ নয়, তবে অফলাইনে মালিক যাচাই করা যায় না — Telegram অ্যাপে verified badge ও প্রোফাইল দেখুন, আর বটকে কখনো OTP, পাসওয়ার্ড বা সিড ফ্রেজ পাঠাবেন না।");
  } else if (!isTelegramHost && !trusted &&
      (hostTokens.some(t => t === "telegram" || editDistance(skeleton(t), "telegram") <= 1 && t.length >= 7) ||
       /(^|[.-])t-me([.-]|$)/.test(host) || host.includes("telegrarn") || host.includes("telegramm"))) {
    score += 20;
    add("Fake Telegram domain. Real Telegram links use t.me, telegram.me or telegram.org — this is " + registrable + ".",
        "ভুয়া Telegram ডোমেইন। আসল Telegram লিংক t.me, telegram.me বা telegram.org — এটি " + registrable + "।");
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

// ---- 8-language i18n (v2.0.0): en, bn, hi, ar (RTL), zh, ja, ru, fr ----
// Detector reasons are generated in English/Bangla; other languages are
// translated here by template, with English fallback for anything new.
const LANGS = {
  en: { name: "English", dir: "ltr", locale: "en-US" },
  bn: { name: "বাংলা", dir: "ltr", locale: "bn-BD" },
  hi: { name: "हिन्दी", dir: "ltr", locale: "hi-IN" },
  ar: { name: "العربية", dir: "rtl", locale: "ar-EG" },
  zh: { name: "中文", dir: "ltr", locale: "zh-CN" },
  ja: { name: "日本語", dir: "ltr", locale: "ja-JP" },
  ru: { name: "Русский", dir: "ltr", locale: "ru-RU" },
  fr: { name: "Français", dir: "ltr", locale: "fr-FR" }
};
const LANG_ORDER = ["en", "bn", "hi", "ar", "zh", "ja", "ru", "fr"];
const EXTRA_LANGS = ["hi", "ar", "zh", "ja", "ru", "fr"];
const LEVEL_I18N = {
  "High risk": { hi: "उच्च जोखिम", ar: "خطر عالٍ", zh: "高风险", ja: "高リスク", ru: "Высокий риск", fr: "Risque élevé" },
  "Be careful": { hi: "सावधान रहें", ar: "كن حذرًا", zh: "请小心", ja: "注意", ru: "Осторожно", fr: "Soyez prudent" },
  "Looks okay": { hi: "ठीक लगता है", ar: "يبدو سليمًا", zh: "看起来没问题", ja: "問題なさそう", ru: "Выглядит нормально", fr: "Semble correct" },
  "Invalid": { hi: "अमान्य लिंक", ar: "رابط غير صالح", zh: "无效链接", ja: "無効なリンク", ru: "Недействительная ссылка", fr: "Lien invalide" },
  "Empty": { hi: "खाली", ar: "فارغ", zh: "空", ja: "空", ru: "Пусто", fr: "Vide" },
  "Strong": { hi: "मज़बूत", ar: "قوية", zh: "强", ja: "強い", ru: "Надёжный", fr: "Fort" },
  "Okay": { hi: "ठीक-ठाक", ar: "مقبولة", zh: "一般", ja: "まあまあ", ru: "Средний", fr: "Correct" },
  "Weak": { hi: "कमज़ोर", ar: "ضعيفة", zh: "弱", ja: "弱い", ru: "Слабый", fr: "Faible" },
  "Very weak": { hi: "बहुत कमज़ोर", ar: "ضعيفة جدًا", zh: "很弱", ja: "とても弱い", ru: "Очень слабый", fr: "Très faible" }
};
function localizeLevel(level, lang, levelBn) {
  if (lang === "bn" && levelBn) return levelBn;
  const m = LEVEL_I18N[level];
  return (m && m[lang]) || level;
}
// [pattern, hi, ar, zh, ja, ru, fr] — $1..$3 = captured values (domains etc.)
const REASON_TEMPLATES = [
[/^This does not look like a valid link\.$/,"यह सही लिंक नहीं लगता।","لا يبدو هذا رابطًا صالحًا.","这看起来不是有效链接。","正しいリンクには見えません。","Это не похоже на правильную ссылку.","Ce lien ne semble pas valide."],
[/^This is a '([^']+):' link, not a normal web page\. Never tap it from a chat\.$/,"यह '$1:' लिंक है, सामान्य वेब पेज नहीं। चैट से कभी न दबाएँ।","هذا رابط '$1:' وليس صفحة ويب عادية. لا تضغطه من محادثة أبدًا.","这是“$1:”链接，不是普通网页。切勿从聊天中点开。","これは「$1:」リンクで、通常のウェブページではありません。チャットから絶対に開かないでください。","Это ссылка «$1:», а не обычная веб-страница. Никогда не открывайте её из чата.","C'est un lien « $1: », pas une page web normale. Ne le touchez jamais depuis un chat."],
[/^This is a '([^']+):' link, not a website\. Check the number\/address yourself\.$/,"यह '$1:' लिंक है, वेबसाइट नहीं। नंबर/पता खुद जाँचें।","هذا رابط '$1:' وليس موقعًا. تحقق من الرقم/العنوان بنفسك.","这是“$1:”链接，不是网站。请自行核对号码/地址。","これは「$1:」リンクで、ウェブサイトではありません。番号・アドレスを自分で確認してください。","Это ссылка «$1:», а не сайт. Проверьте номер/адрес сами.","C'est un lien « $1: », pas un site web. Vérifiez vous-même le numéro/l'adresse."],
[/^A 'view-source:' link hides where it really leads\.$/,"'view-source:' लिंक असली गंतव्य छिपाता है।","رابط 'view-source:' يخفي وجهته الحقيقية.","“view-source:”链接会隐藏真实去向。","「view-source:」リンクは本当の行き先を隠します。","Ссылка «view-source:» скрывает, куда она ведёт на самом деле.","Un lien « view-source: » cache sa vraie destination."],
[/^The link contains invisible or text-flipping characters/,"लिंक में अदृश्य या टेक्स्ट पलटने वाले अक्षर हैं — असली पता छिपाने की चाल।","يحتوي الرابط على أحرف غير مرئية أو مقلوبة — حيلة لإخفاء العنوان الحقيقي.","链接含有不可见或翻转文字的字符——这是隐藏真实地址的伎俩。","リンクに不可見または文字を反転させる文字が含まれています。本当のアドレスを隠す手口です。","Ссылка содержит невидимые или переворачивающие текст символы — приём для маскировки настоящего адреса.","Le lien contient des caractères invisibles ou qui inversent le texte — une ruse pour cacher la vraie adresse."],
[/^Backslashes in the link\./,"लिंक में बैकस्लैश हैं। ब्राउज़र इन्हें स्लैश मानता है, इसलिए पढ़ी गई साइट असली न हो सकती है।","في الرابط شرطات عكسية. يتعامل معها المتصفح كشرطات، فقد لا يكون الموقع الذي تقرأه هو الحقيقي.","链接中有反斜杠。浏览器会把它们当作斜杠，所以你读到的网站可能不是真的。","リンクにバックスラッシュがあります。ブラウザはスラッシュとして扱うため、読んだサイトが本物とは限りません。","В ссылке есть обратные слэши. Браузер считает их обычными, поэтому сайт может быть не тем, что вы прочитали.","Des antislashs dans le lien. Le navigateur les traite comme des slashs, le site lu n'est peut-être pas le vrai."],
[/^No HTTPS\./,"HTTPS नहीं है। कनेक्शन एन्क्रिप्टेड नहीं है।","لا يوجد HTTPS. الاتصال غير مشفّر.","没有 HTTPS，连接未加密。","HTTPSがありません。接続は暗号化されていません。","Нет HTTPS. Соединение не зашифровано.","Pas de HTTPS. La connexion n'est pas chiffrée."],
[/^The link uses a raw IP address/,"डोमेन नाम के बजाय सीधा IP पता इस्तेमाल हुआ है।","يستخدم الرابط عنوان IP مباشرًا بدل اسم النطاق.","链接使用原始 IP 地址，而不是域名。","ドメイン名ではなく生のIPアドレスを使っています。","Ссылка использует прямой IP-адрес вместо доменного имени.","Le lien utilise une adresse IP brute au lieu d'un nom de domaine."],
[/^That IP is a private\/local address/,"वह IP निजी/स्थानीय पता है, सार्वजनिक वेबसाइट नहीं।","ذلك الـIP عنوان خاص/محلي وليس موقعًا عامًا.","该 IP 是私有/本地地址，不是公开网站。","そのIPはプライベート／ローカルアドレスで、公開サイトではありません。","Этот IP — частный/локальный адрес, а не публичный сайт.","Cette IP est une adresse privée/locale, pas un site public."],
[/^The IP is written in a disguised form/,"IP छिपे रूप में लिखा है (हेक्स/ऑक्टल/एक संख्या)।","الـIP مكتوب بصورة متنكرة (ست عشري/ثماني/رقم واحد).","IP 以伪装形式书写（十六进制/八进制/单个数）。","IPが変装した形（16進数・8進数・単一数値）で書かれています。","IP записан в замаскированном виде (hex/восьмеричный/одно число).","L'IP est écrite sous forme déguisée (hex/octal/nombre unique)."],
[/^The domain contains non-English look-alike letters/,"डोमेन में अंग्रेज़ी जैसे दिखने वाले दूसरे अक्षर हैं। अक्षर-दर-अक्षर पढ़ें।","يحتوي النطاق على أحرف تشبه الإنجليزية. اقرأه حرفًا بحرف.","域名含有形似英文的其他字母。请逐字核对。","ドメインに英語に似た別の文字が含まれています。一文字ずつ読んでください。","Домен содержит похожие на английские буквы. Читайте по буквам.","Le domaine contient des lettres ressemblant à l'anglais. Lisez-le lettre par lettre."],
[/^Punycode domain/,"Punycode डोमेन (xn--) — असली ब्रांड नामों की नकल के लिए इस्तेमाल होता है।","نطاق Punycode (xn--) — يُستخدم لتقليد أسماء العلامات الحقيقية.","Punycode 域名（xn--）——常用于仿冒真实品牌。","Punycodeドメイン（xn--）— 本物のブランド名を偽装するのに使われます。","Punycode-домен (xn--) — часто используется для подделки брендов.","Domaine Punycode (xn--) — souvent utilisé pour imiter de vraies marques."],
[/^Encoded characters \(%\) inside the domain/,"डोमेन के अंदर ही एन्कोड किए अक्षर (%) — जो दिखता है वह असली पता नहीं है।","أحرف مشفّرة (%) داخل النطاق نفسه — ما تراه ليس العنوان الحقيقي.","域名内部有编码字符（%）——你看到的不是真实地址。","ドメイン自体の中にエンコード文字（%）があります。見えているものが本当のアドレスではありません。","Закодированные символы (%) внутри самого домена — видимый адрес не настоящий.","Caractères encodés (%) dans le domaine même — l'adresse vue n'est pas la vraie."],
[/^Double-encoded text/,"लिंक में डबल-एन्कोड किया टेक्स्ट (%25...) — फ़िल्टर से बचने के लिए।","نص مزدوج التشفير (%25...) في الرابط للتهرب من المرشحات.","链接中有双重编码文本（%25...），用于绕过过滤。","リンクに二重エンコードされた文字（%25...）があります。フィルター回避のためです。","Двойное кодирование (%25...) в ссылке, чтобы обойти фильтры.","Texte doublement encodé (%25...) dans le lien, pour passer les filtres."],
[/^Encoded slash\/backslash/,"पथ में एन्कोड किया स्लैश/बैकस्लैश/@/डॉट — असली पेज संरचना छिपी है।","شرطة/@/نقطة مشفّرة في المسار تخفي بنية الصفحة الحقيقية.","路径中有编码的斜杠/反斜杠/@/点，隐藏了真实页面结构。","パスにエンコードされたスラッシュ・@・ドットがあり、本当の構造を隠しています。","Закодированные слэш/@/точка в пути скрывают настоящую структуру страницы.","Slash/@/point encodé dans le chemin, cachant la vraie structure."],
[/^The link hides the real site after an @ sign/,"@ चिह्न के बाद असली साइट छिपी है। @ से पहले सब सजावट है।","يخفي الرابط الموقع الحقيقي بعد علامة @. كل ما قبل @ مجرد زخرفة.","链接把真实网站藏在 @ 符号之后。@ 之前全是装饰。","@記号の後に本当のサイトが隠れています。@より前は飾りです。","Ссылка прячет настоящий сайт после знака @. Всё до @ — декорация.","Le lien cache le vrai site après un @. Tout avant le @ est décoratif."],
[/^A trusted-looking name is placed before the @.*real domain is (\S+)\.$/,"@ से पहले भरोसेमंद नाम रखकर धोखा दिया गया है। असली डोमेन $1 है।","وُضع اسم يبدو موثوقًا قبل @ لخداعك. النطاق الحقيقي هو $1.","@ 前放了看似可信的名字来骗你。真实域名是 $1。","@の前に信頼できそうな名前を置いて騙しています。本当のドメインは $1 です。","Перед @ поставлено вызывающее доверие имя. Настоящий домен — $1.","Un nom de confiance est placé avant le @ pour vous tromper. Le vrai domaine est $1."],
[/^Multiple @ signs/,"लिंक में कई @ चिह्न — असली गंतव्य भ्रमित हो सकता है।","علامات @ متعددة في الرابط قد تربك الوجهة الحقيقية.","链接中有多个 @ 符号，可能混淆真实去向。","リンクに@が複数あり、行き先が分かりにくくなります。","Несколько знаков @ в ссылке могут запутать настоящий адрес.","Plusieurs @ dans le lien, ce qui peut masquer la vraie destination."],
[/^Many hyphens in the domain/,"डोमेन में बहुत हाइफ़न — नकली साइट की आम चाल।","شرطات كثيرة في النطاق — حيلة شائعة للمواقع المزيفة.","域名中连字符很多，是假网站的常见伎俩。","ドメインにハイフンが多く、偽サイトの定番の手口です。","Много дефисов в домене — частый приём поддельных сайтов.","Beaucoup de traits d'union dans le domaine, ruse classique des faux sites."],
[/^Too many subdomains/,"बहुत ज़्यादा सबडोमेन। असली साइटों को इतने नहीं चाहिए।","نطاقات فرعية كثيرة جدًا. المواقع الحقيقية نادرًا ما تحتاجها.","子域名太多。真实网站很少需要这么多。","サブドメインが多すぎます。本物のサイトには不要です。","Слишком много поддоменов. Настоящим сайтам столько не нужно.","Trop de sous-domaines. Les vrais sites en ont rarement autant."],
[/^Very long domain name/,"बहुत लंबा डोमेन नाम — अक्सर लालच वाले शब्द भरे होते हैं।","اسم نطاق طويل جدًا — غالبًا محشو بكلمات إغراء.","域名很长，常塞满诱饵词。","ドメイン名がとても長く、誘い文句が詰め込まれがちです。","Очень длинное имя домена, часто набитое словами-приманками.","Nom de domaine très long, souvent rempli de mots-appâts."],
[/^Unusual port \((\d+)\)/,"असामान्य पोर्ट ($1)। असली लॉगिन पेजों पर ऐसा लगभग कभी नहीं होता।","منفذ غير معتاد ($1). صفحات الدخول الحقيقية نادرًا ما تستخدمه.","异常端口（$1）。真实登录页几乎不会用。","珍しいポート（$1）です。本物のログインページではほぼ使いません。","Необычный порт ($1). Настоящие страницы входа его почти не используют.","Port inhabituel ($1). Les vraies pages de connexion ne l'utilisent presque jamais."],
[/^Very long link/,"बहुत लंबा लिंक — असली गंतव्य छिपा सकता है।","رابط طويل جدًا قد يخفي الوجهة الحقيقية.","链接很长，可能隐藏真实去向。","リンクがとても長く、行き先を隠せます。","Очень длинная ссылка может скрывать настоящий адрес.","Lien très long, qui peut cacher la vraie destination."],
[/^Many tracking\/redirect parameters \((\d+)\)/,"लिंक में बहुत ट्रैकिंग/रीडायरेक्ट पैरामीटर ($1) भरे हैं।","معاملات تتبع/إعادة توجيه كثيرة ($1) محشوة في الرابط.","链接塞了很多跟踪/跳转参数（$1）。","リンクに追跡・リダイレクトのパラメータが多く（$1）詰まっています。","В ссылку набито много параметров отслеживания/перенаправления ($1).","Beaucoup de paramètres de suivi/redirection ($1) dans le lien."],
[/^The domain looks randomly generated/,"डोमेन बेतरतीब बना लगता है — इस्तेमाल के बाद फेंक दिए जाने वाले स्कैम डोमेन जैसा।","يبدو النطاق مولّدًا عشوائيًا مثل نطاقات الاحتيال التي تُرمى بعد الاستخدام.","域名像是随机生成的，类似用完就扔的诈骗域名。","ドメインがランダム生成のようで、使い捨て詐欺ドメインに似ています。","Домен выглядит случайно сгенерированным, как одноразовые мошеннические домены.","Le domaine semble généré au hasard, comme les domaines d'arnaque jetables."],
[/^The domain name looks a bit random/,"डोमेन नाम कुछ बेतरतीब लगता है। किसने भेजा, जाँचें।","اسم النطاق يبدو عشوائيًا قليلًا. تحقق ممن أرسله.","域名有点随机。请核对发送者。","ドメイン名が少しランダムに見えます。送信者を確認してください。","Имя домена выглядит немного случайным. Проверьте отправителя.","Le nom de domaine semble un peu aléatoire. Vérifiez l'expéditeur."],
[/^Shortened link/,"छोटा किया लिंक — असल में कहाँ जाएगा, दिख नहीं रहा।","رابط مختصر — لا ترى إلى أين يذهب حقًا.","短链接——看不到它真正去哪里。","短縮リンクです。本当の行き先が見えません。","Сокращённая ссылка — не видно, куда она ведёт на самом деле.","Lien raccourci — on ne voit pas où il mène vraiment."],
[/^Hosted on free user-content hosting \(([^)]+)\)/,"मुफ़्त यूज़र-होस्टिंग ($1) पर रखा है — कोई भी मिनटों में पेज बना सकता है।","مستضاف على استضافة مجانية ($1) — أي شخص يستطيع نشر صفحة في دقائق.","托管在免费用户托管（$1）上——任何人几分钟就能发布页面。","無料ユーザーホスティング（$1）にあります。誰でも数分でページを作れます。","Размещено на бесплатном хостинге ($1) — любой может опубликовать страницу за минуты.","Hébergé sur un hébergement gratuit ($1) — n'importe qui peut publier une page en quelques minutes."],
[/^Cheap throwaway domain ending \(\.([^)]+)\)/,"सस्ता एकबार-इस्तेमाल डोमेन (.$1) — स्कैम साइटों पर आम है।","نهاية نطاق رخيصة (.$1) شائعة في مواقع الاحتيال.","廉价一次性域名后缀（.$1），诈骗网站常用。","安い使い捨てドメイン（.$1）で、詐欺サイトに多いです。","Дешёвое одноразовое окончание домена (.$1), часто у мошенников.","Extension de domaine jetable bon marché (.$1), fréquente chez les arnaqueurs."],
[/^Double file extension/,"डबल फ़ाइल एक्सटेंशन (.pdf.exe जैसा) — दस्तावेज़ के भेष में असल में प्रोग्राम।","امتداد ملف مزدوج (مثل .pdf.exe) — برنامج متنكر في صورة مستند.","双重文件扩展名（如 .pdf.exe）——伪装成文档的程序。","二重拡張子（.pdf.exeなど）— 文書のふりをしたプログラムです。","Двойное расширение файла (как .pdf.exe) — программа под видом документа.","Double extension de fichier (comme .pdf.exe) — un programme déguisé en document."],
[/^This link downloads a (\S+) file/,"यह लिंक $1 फ़ाइल डाउनलोड करता है। चैट लिंक से कभी ऐप इंस्टॉल न करें।","هذا الرابط ينزّل ملف $1. لا تثبّت تطبيقات من رابط محادثة أبدًا.","此链接会下载 $1 文件。切勿从聊天链接安装应用。","このリンクは $1 ファイルをダウンロードします。チャットのリンクからアプリを入れないでください。","Эта ссылка скачивает файл $1. Никогда не устанавливайте приложения по ссылке из чата.","Ce lien télécharge un fichier $1. N'installez jamais d'app depuis un lien de chat."],
[/^The redirect parameter contains a script link/,"रीडायरेक्ट पैरामीटर में स्क्रिप्ट लिंक है। न दबाएँ।","معامل إعادة التوجيه يحتوي رابط سكربت. لا تضغطه.","跳转参数中含有脚本链接。不要点。","リダイレクトパラメータにスクリプトリンクがあります。開かないでください。","Параметр перенаправления содержит скриптовую ссылку. Не нажимайте.","Le paramètre de redirection contient un lien script. Ne le touchez pas."],
[/^The link redirects through another address \(([^)]+)\)/,"लिंक दूसरे पते ($1) से घूमकर जाता है — आखिरी पेज छिपा है।","يمر الرابط عبر عنوان آخر ($1) مخفيًا الصفحة الأخيرة.","链接经另一个地址（$1）跳转，隐藏了最终页面。","リンクは別のアドレス（$1）を経由し、最後のページを隠しています。","Ссылка идёт через другой адрес ($1), скрывая конечную страницу.","Le lien passe par une autre adresse ($1), cachant la page finale."],
[/^A second web address is buried/,"इस लिंक के पथ के अंदर दूसरा वेब पता छिपा है।","عنوان ويب ثانٍ مدفون داخل مسار هذا الرابط.","此链接路径里埋着第二个网址。","このリンクのパスの中に別のウェブアドレスが埋まっています。","Внутри пути этой ссылки спрятан второй веб-адрес.","Une deuxième adresse web est cachée dans le chemin de ce lien."],
[/^'([^']+)' is only a subdomain here\. The real domain is (\S+)\.$/,"'$1' यहाँ सिर्फ़ सबडोमेन है। असली डोमेन $2 है।","'$1' هنا مجرد نطاق فرعي. النطاق الحقيقي هو $2.","“$1”在这里只是子域名。真实域名是 $2。","「$1」はここではサブドメインに過ぎません。本当のドメインは $2 です。","«$1» здесь лишь поддомен. Настоящий домен — $2.","« $1 » n'est ici qu'un sous-domaine. Le vrai domaine est $2."],
[/^Uses bait words \(([^)]*)\) but is not the official domain\.$/,"लालच वाले शब्द ($1) इस्तेमाल किए हैं, लेकिन यह आधिकारिक डोमेन नहीं है।","يستخدم كلمات إغراء ($1) لكنه ليس النطاق الرسمي.","使用了诱饵词（$1），但这不是官方域名。","誘い言葉（$1）を使っていますが、公式ドメインではありません。","Использует слова-приманки ($1), но это не официальный домен.","Utilise des mots-appâts ($1) mais ce n'est pas le domaine officiel."],
[/^The domain copies the name '([^']+)' but is not the real site \(official: ([^)]+)\)\.$/,"डोमेन '$1' नाम की नकल करता है, लेकिन असली साइट नहीं है (आधिकारिक: $2)।","ينسخ النطاق اسم '$1' لكنه ليس الموقع الحقيقي (الرسمي: $2).","域名冒用了“$1”之名，但不是真实网站（官方：$2）。","ドメインは「$1」の名前を真似ていますが本物ではありません（公式：$2）。","Домен копирует имя «$1», но это не настоящий сайт (официальный: $2).","Le domaine copie le nom « $1 » mais n'est pas le vrai site (officiel : $2)."],
[/^The domain is a look-alike spelling of '([^']+)'/,"डोमेन '$1' जैसी दिखने वाली वर्तनी है। अक्षर-दर-अक्षर पढ़ें।","النطاق تهجئة تشبه '$1'. اقرأه حرفًا بحرف.","域名是“$1”的仿冒拼写。请逐字核对。","ドメインは「$1」に似た綴りです。一文字ずつ読んでください。","Домен — похожее написание «$1». Читайте по буквам.","Le domaine est une orthographe ressemblant à « $1 ». Lisez lettre par lettre."],
[/^'([^']+)' appears in the page path, but the domain itself is (\S+) - not the official site\.$/,"'$1' पेज पथ में है, लेकिन डोमेन खुद $2 है — आधिकारिक साइट नहीं।","يظهر '$1' في مسار الصفحة، لكن النطاق نفسه $2 — ليس الموقع الرسمي.","“$1”出现在页面路径中，但域名本身是 $2——不是官方网站。","「$1」はページパスにありますが、ドメイン自体は $2 で公式サイトではありません。","«$1» есть в пути страницы, но сам домен — $2, не официальный сайт.","« $1 » apparaît dans le chemin, mais le domaine est $2 — pas le site officiel."],
[/^The page path asks for sensitive things \(([^)]*)\)/,"अनाधिकारिक डोमेन के पेज पर संवेदनशील चीज़ें ($1) मांगी जा रही हैं।","يطلب مسار الصفحة أشياء حساسة ($1) على نطاق غير رسمي.","非官方域名的页面路径索要敏感信息（$1）。","非公式ドメインのページパスで機密情報（$1）を求めています。","Путь страницы запрашивает чувствительные вещи ($1) на неофициальном домене.","Le chemin demande des choses sensibles ($1) sur un domaine non officiel."],
[/^The link itself carries a (\S+) value/,"लिंक के अंदर ही $1 का मान है। असली सेवाएँ कभी लिंक में यह नहीं देतीं।","يحمل الرابط نفسه قيمة $1. الخدمات الحقيقية لا تضع ذلك في رابط أبدًا.","链接本身携带 $1 值。真实服务绝不会把这个放在链接里。","リンク自体に $1 の値が入っています。本物のサービスはリンクに入れません。","Сама ссылка несёт значение $1. Настоящие сервисы никогда так не делают.","Le lien lui-même contient une valeur $1. Les vrais services ne font jamais cela."],
[/^A copied brand name plus bait words/,"नकली ब्रांड नाम और लालच वाले शब्द एक साथ — स्कैम का क्लासिक मेल।","اسم علامة منسوخ مع كلمات إغراء — مزيج الاحتيال الكلاسيكي.","冒用品牌名加诱饵词——经典诈骗组合。","ブランド名の真似と誘い言葉の組み合わせは詐欺の定番です。","Скопированное имя бренда плюс слова-приманки — классическая схема мошенников.","Nom de marque copié plus mots-appâts — la combinaison classique d'arnaque."],
[/^This matches a known official domain \(([^)]+)\)\.$/,"यह ज्ञात आधिकारिक डोमेन ($1) से मेल खाता है।","هذا يطابق نطاقًا رسميًا معروفًا ($1).","这与已知官方域名（$1）相符。","既知の公式ドメイン（$1）と一致します。","Это совпадает с известным официальным доменом ($1).","Cela correspond à un domaine officiel connu ($1)."],
[/^No obvious red flags found/,"स्पष्ट खतरे के संकेत नहीं मिले। फिर भी दबाने से पहले भेजने वाले की जाँच करें।","لم يتم العثور على علامات خطر واضحة. تحقق من المرسل قبل الضغط رغم ذلك.","未发现明显危险信号。点开前仍请核对发送者。","明らかな危険信号は見つかりませんでした。それでも開く前に送信者を確認してください。","Явных тревожных признаков не найдено. Всё равно проверьте отправителя.","Aucun signal d'alerte évident. Vérifiez quand même l'expéditeur avant de toucher."],
[/^It mentions PIN \/ OTP \/ password/,"इसमें PIN / OTP / पासवर्ड का ज़िक्र है। असली bKash, Nagad या बैंक संदेश या लिंक से ये कभी नहीं मांगते।","يذكر PIN / OTP / كلمة المرور. bKash وNagad والبنوك الحقيقية لا تطلبها برسالة أو رابط أبدًا.","它提到 PIN / OTP / 密码。真正的 bKash、Nagad 或银行绝不会通过消息或链接索要这些。","PIN／OTP／パスワードに触れています。本物のbKash・Nagad・銀行はメッセージやリンクで求めません。","Упоминается PIN / OTP / пароль. Настоящие bKash, Nagad и банки никогда не просят их по сообщению или ссылке.","Il mentionne PIN / OTP / mot de passe. Les vrais bKash, Nagad ou banques ne les demandent jamais par message ou lien."],
[/^Pressure \/ urgency language/,"दबाव / जल्दी की भाषा — स्कैमर सोचने का समय नहीं देते।","لغة ضغط / استعجال — المحتالون يستعجلونك حتى لا تفكر.","施压/紧急用语——骗子催促你，让你来不及思考。","圧力・緊急をあおる言葉です。詐欺師は考えさせないよう急がせます。","Давление / срочность — мошенники торопят, чтобы вы не думали.","Langage de pression / d'urgence — les arnaqueurs vous pressent pour vous empêcher de réfléchir."],
[/^Prize \/ free-money bait/,"इनाम / मुफ़्त पैसे का लालच। अनपेक्षित जीत लगभग हमेशा जाल होती है।","طُعم جائزة / مال مجاني. الفوز غير المتوقع فخ دائمًا تقريبًا.","奖品/免费金钱诱饵。意外中奖几乎总是陷阱。","賞金・無料マネーの誘いです。予期せぬ当選はほぼ罠です。","Приманка призом / бесплатными деньгами. Неожиданный выигрыш — почти всегда ловушка.","Appât de prix / argent gratuit. Un gain inattendu est presque toujours un piège."],
[/^It pushes you to verify \/ log in \/ claim/,"यह लिंक के ज़रिए सत्यापित / लॉगिन / दावा करने का दबाव डालता है।","يدفعك للتحقق / تسجيل الدخول / المطالبة عبر رابط.","它催你通过链接验证/登录/领取。","リンク経由で確認・ログイン・請求するよう迫っています。","Вас подталкивают подтвердить / войти / получить через ссылку.","Il vous pousse à vérifier / vous connecter / réclamer via un lien."],
[/^It uses a trusted name/,"यह भरोसेमंद नाम (बैंक / मोबाइल मनी / विश्वविद्यालय / सरकार) इस्तेमाल करता है। भेजने वाला और डोमेन सचमुच उनके हैं या नहीं, जाँचें।","يستخدم اسمًا موثوقًا (بنك / مال عبر الهاتف / جامعة / حكومة). تحقق أن المرسل والنطاق لهما حقًا.","它使用了可信名称（银行/移动支付/大学/政府）。请核对发送者和域名是否真是他们的。","信頼できる名前（銀行・モバイルマネー・大学・政府）を使っています。送信者とドメインが本物か確認してください。","Используется доверенное имя (банк / мобильные деньги / университет / правительство). Проверьте отправителя и домен.","Il utilise un nom de confiance (banque / mobile money / université / gouvernement). Vérifiez l'expéditeur et le domaine."],
[/^It asks for money \/ a fee first/,"यह पहले पैसे / फ़ीस मांगता है — अग्रिम-फ़ीस स्कैम का क्लासिक तरीका।","يطلب مالًا / رسمًا أولًا — نمط احتيال الرسوم المسبقة الكلاسيكي.","它先要钱/费用——典型的预付费诈骗。","先にお金・手数料を求めています。前払い詐欺の典型です。","Сначала просят деньги / сбор — классическая схема предоплаты.","Il demande d'abord de l'argent / des frais — arnaque classique aux frais d'avance."],
[/^A personal mobile number is given/,"आधिकारिक हेल्पलाइन के बजाय व्यक्तिगत मोबाइल नंबर पर संपर्क करने को कहा गया है।","أُعطي رقم هاتف شخصي للتواصل بدل خط المساعدة الرسمي.","给的是个人手机号，而不是官方客服热线。","公式ヘルプラインではなく個人の携帯番号が連絡先になっています。","Дан личный мобильный номер вместо официальной горячей линии.","Un numéro mobile personnel est donné au lieu d'une assistance officielle."],
[/^A link inside the message is high risk \((\d+)\/100\)/,"संदेश के अंदर का लिंक उच्च जोखिम का है ($1/100)। न खोलें।","رابط داخل الرسالة عالي الخطر ($1/100). لا تفتحه.","消息中的链接风险很高（$1/100）。不要打开。","メッセージ内のリンクは高リスク（$1/100）です。開かないでください。","Ссылка в сообщении высокого риска ($1/100). Не открывайте.","Un lien dans le message est à haut risque ($1/100). Ne l'ouvrez pas."],
[/^A link inside the message needs caution \((\d+)\/100\)/,"संदेश के अंदर के लिंक में सावधानी चाहिए ($1/100)।","رابط داخل الرسالة يحتاج حذرًا ($1/100).","消息中的链接需要小心（$1/100）。","メッセージ内のリンクには注意が必要です（$1/100）。","Ссылка в сообщении требует осторожности ($1/100).","Un lien dans le message demande de la prudence ($1/100)."],
[/^No link found in the message/,"संदेश में कोई लिंक नहीं मिला। फिर भी कुछ करने से पहले भेजने वाले की जाँच करें।","لم يتم العثور على رابط في الرسالة. تحقق من المرسل قبل التصرف رغم ذلك.","消息中未发现链接。行动前仍请核对发送者。","メッセージにリンクは見つかりませんでした。それでも送信者を確認してください。","Ссылка в сообщении не найдена. Всё равно проверьте отправителя.","Aucun lien trouvé dans le message. Vérifiez quand même l'expéditeur."],
[/^No obvious scam patterns found/,"स्पष्ट स्कैम पैटर्न नहीं मिला। फिर भी भेजने वाले की जाँच करें।","لم يتم العثور على أنماط احتيال واضحة. تحقق من المرسل رغم ذلك.","未发现明显诈骗模式。仍请核对发送者。","明らかな詐欺パターンは見つかりませんでした。それでも送信者を確認してください。","Явных признаков мошенничества не найдено. Всё равно проверьте отправителя.","Aucun schéma d'arnaque évident. Vérifiez quand même l'expéditeur."],
[/^Type a password to check it/,"जाँचने के लिए पासवर्ड लिखें। यह आपके डिवाइस से बाहर नहीं जाता।","اكتب كلمة مرور لفحصها. لا تغادر جهازك أبدًا.","输入密码进行检查。它不会离开你的设备。","確認するパスワードを入力してください。デバイスから出ることはありません。","Введите пароль для проверки. Он не покидает ваше устройство.","Tapez un mot de passe pour le tester. Il ne quitte jamais votre appareil."],
[/^Use at least 12 characters\.$/,"कम से कम 12 अक्षर इस्तेमाल करें।","استخدم 12 حرفًا على الأقل.","至少使用 12 个字符。","12文字以上を使ってください。","Используйте не менее 12 символов.","Utilisez au moins 12 caractères."],
[/^Mix small and capital letters\.$/,"छोटे और बड़े अक्षर मिलाएँ।","امزج الحروف الصغيرة والكبيرة.","混合大小写字母。","小文字と大文字を混ぜてください。","Смешивайте строчные и заглавные буквы.","Mélangez minuscules et majuscules."],
[/^Add numbers\.$/,"संख्या जोड़ें।","أضف أرقامًا.","添加数字。","数字を加えてください。","Добавьте цифры.","Ajoutez des chiffres."],
[/^Add a symbol like/,"! @ # $ जैसा चिह्न जोड़ें।","أضف رمزًا مثل ! @ # $.","添加 ! @ # $ 之类的符号。","! @ # $ のような記号を加えてください。","Добавьте символ, например ! @ # $.","Ajoutez un symbole comme ! @ # $."],
[/^Contains a very common word/,"इसमें बहुत आम शब्द है। हमलावर पहले यही आज़माते हैं।","يحتوي كلمة شائعة جدًا. المهاجمون يجربونها أولًا.","包含非常常见的词。攻击者会先试这些。","とても一般的な単語が含まれています。攻撃者はまずこれを試します。","Содержит очень распространённое слово. Атакующие пробуют их первыми.","Contient un mot très courant. Les attaquants les essaient d'abord."],
[/^Avoid repeating the same character/,"एक ही अक्षर बार-बार न दोहराएँ।","تجنب تكرار نفس الحرف مرات كثيرة.","避免多次重复同一字符。","同じ文字を何度も繰り返さないでください。","Не повторяйте один символ много раз.","Évitez de répéter le même caractère de nombreuses fois."],
[/^A year in the password is easy to guess/,"पासवर्ड में साल अनुमान लगाना आसान है। जन्म का साल हो तो हटा दें।","السنة في كلمة المرور سهلة التخمين. احذفها إن كانت سنة ميلادك.","密码中的年份很容易猜。如果是出生年份，请删掉。","パスワード内の年は推測しやすいです。生年なら削除してください。","Год в пароле легко угадать. Уберите его, если это год рождения.","Une année dans le mot de passe est facile à deviner. Retirez-la si c'est votre année de naissance."],
[/^Good password\./,"अच्छा पासवर्ड। हर खाते के लिए अलग पासवर्ड इस्तेमाल करें और 2-चरण सत्यापन चालू करें।","كلمة مرور جيدة. استخدم مختلفة لكل حساب وفعّل التحقق بخطوتين.","密码不错。每个账户用不同密码，并开启两步验证。","良いパスワードです。アカウントごとに違うものを使い、2段階認証を有効にしてください。","Хороший пароль. Используйте разные для каждого аккаунта и включите двухэтапную проверку.","Bon mot de passe. Utilisez-en un différent par compte et activez la vérification en 2 étapes."],
[/^This Telegram link asks for an OTP/,"यह Telegram लिंक OTP, पासवर्ड या क्रिप्टो सीड फ्रेज़ मांगता है। असली बॉट या Telegram कर्मचारी को ये कभी नहीं चाहिए — कभी न भेजें।","يطلب رابط Telegram هذا OTP أو كلمة مرور أو عبارة استرداد. لا يحتاج أي بوت حقيقي أو موظف Telegram إليها أبدًا — لا ترسلها أبدًا.","此 Telegram 链接索要 OTP、密码或加密助记词。真正的机器人或 Telegram 员工永远不需要这些——切勿发送。","このTelegramリンクはOTP・パスワード・暗号資産のシードフレーズを求めています。本物のボットやTelegram職員が求めることはありません。絶対に送らないでください。","Эта ссылка Telegram просит OTP, пароль или seed-фразу. Настоящему боту или сотруднику Telegram они никогда не нужны — не отправляйте.","Ce lien Telegram demande un OTP, un mot de passe ou une phrase de récupération crypto. Aucun vrai bot ni employé Telegram n'en a besoin — ne les envoyez jamais."],
[/^Known official Telegram bot \(@([^)]+)\) on the official (\S+) domain\.$/,"ज्ञात आधिकारिक Telegram बॉट (@$1), आधिकारिक $2 डोमेन पर।","بوت Telegram رسمي معروف (@$1) على النطاق الرسمي $2.","已知官方 Telegram 机器人（@$1），位于官方 $2 域名。","既知の公式Telegramボット（@$1）、公式 $2 ドメイン上です。","Известный официальный бот Telegram (@$1) на официальном домене $2.","Bot Telegram officiel connu (@$1) sur le domaine officiel $2."],
[/^Telegram bot link \(@([^)]+)\)\./,"Telegram बॉट लिंक (@$1)। सिर्फ़ बॉट का नाम स्कैम का संकेत नहीं है, लेकिन मालिक ऑफ़लाइन सत्यापित नहीं हो सकता — Telegram ऐप में verified badge और प्रोफ़ाइल देखें, और बॉट को कभी OTP, पासवर्ड या सीड फ्रेज़ न भेजें।","رابط بوت Telegram (@$1). اسم البوت وحده ليس علامة احتيال، لكن لا يمكن التحقق من المالك دون اتصال — تحقق من شارة التوثيق والملف داخل تطبيق Telegram، ولا ترسل OTP أو كلمة مرور أو عبارة استرداد لبوت أبدًا.","Telegram 机器人链接（@$1）。仅机器人名字不是诈骗迹象，但无法离线验证所有者——请在 Telegram 应用内查看认证徽章和资料，切勿向机器人发送 OTP、密码或助记词。","Telegramボットリンク（@$1）。ボット名だけでは詐欺の兆候ではありませんが、所有者はオフラインで確認できません。Telegramアプリで認証バッジとプロフィールを確認し、OTP・パスワード・シードフレーズをボットに送らないでください。","Ссылка на бота Telegram (@$1). Само имя бота — не признак мошенничества, но владельца нельзя проверить офлайн: посмотрите значок верификации и профиль в приложении Telegram и никогда не отправляйте боту OTP, пароль или seed-фразу.","Lien de bot Telegram (@$1). Le nom d'un bot seul n'est pas un signe d'arnaque, mais le propriétaire ne peut pas être vérifié hors ligne — vérifiez le badge vérifié et le profil dans l'app Telegram, et n'envoyez jamais OTP, mot de passe ou phrase de récupération à un bot."],
[/^Fake Telegram domain\..*this is (\S+)\.$/,"नकली Telegram डोमेन। असली Telegram लिंक t.me, telegram.me या telegram.org इस्तेमाल करते हैं — यह $1 है।","نطاق Telegram مزيف. روابط Telegram الحقيقية تستخدم t.me أو telegram.me أو telegram.org — هذا $1.","假 Telegram 域名。真正的 Telegram 链接使用 t.me、telegram.me 或 telegram.org——这是 $1。","偽Telegramドメインです。本物のTelegramリンクは t.me、telegram.me、telegram.org を使います。これは $1 です。","Поддельный домен Telegram. Настоящие ссылки Telegram используют t.me, telegram.me или telegram.org — а это $1.","Faux domaine Telegram. Les vrais liens Telegram utilisent t.me, telegram.me ou telegram.org — ceci est $1."],
[/^It asks for a crypto seed phrase/,"यह क्रिप्टो सीड फ्रेज़ / प्राइवेट की मांगता है। असली बॉट, वॉलेट या सपोर्ट टीम को यह कभी नहीं चाहिए — जिसके पास यह है, वॉलेट उसी का है।","يطلب عبارة استرداد / مفتاحًا خاصًا. لا يحتاج أي بوت أو محفظة أو فريق دعم حقيقي إليها أبدًا — من يملكها يملك المحفظة.","它索要加密助记词/私钥。真正的机器人、钱包或客服永远不需要它——谁拥有它，谁就拥有钱包。","暗号資産のシードフレーズ／秘密鍵を求めています。本物のボット・ウォレット・サポートが求めることはありません。持っている人がウォレットの所有者です。","Просят seed-фразу / приватный ключ. Настоящему боту, кошельку или поддержке они никогда не нужны — у кого они, того и кошелёк.","Il demande une phrase de récupération / clé privée crypto. Aucun vrai bot, portefeuille ou support n'en a besoin — qui la possède possède le portefeuille."],
];
function localizeReason(text, lang) {
  if (!EXTRA_LANGS.includes(lang)) return text;
  const idx = EXTRA_LANGS.indexOf(lang) + 1;
  for (const row of REASON_TEMPLATES) {
    const m = String(text).match(row[0]);
    if (m) return row[idx].replace(/\$(\d)/g, (_, n) => m[Number(n)] || "");
  }
  return text; // English fallback for anything untranslated
}
function localizeReasons(result, lang) {
  if (lang === "bn") return result.reasonsBn || result.reasons || [];
  if (lang === "en" || !result.reasons) return result.reasons || [];
  return result.reasons.map(r => localizeReason(r, lang));
}
function localizeTips(result, lang) {
  if (lang === "bn") return result.tipsBn || result.tips || [];
  if (lang === "en" || !result.tips) return result.tips || [];
  return result.tips.map(r => localizeReason(r, lang));
}
const REPORT_I18N = {
  report: { hi: "रिपोर्ट", ar: "تقرير", zh: "报告", ja: "レポート", ru: "отчёт", fr: "rapport" },
  link: { hi: "लिंक", ar: "الرابط", zh: "链接", ja: "リンク", ru: "Ссылка", fr: "Lien" },
  result: { hi: "परिणाम", ar: "النتيجة", zh: "结果", ja: "結果", ru: "Результат", fr: "Résultat" },
  risk: { hi: "जोखिम", ar: "الخطر", zh: "风险", ja: "リスク", ru: "риск", fr: "risque" },
  neverPin: { hi: "अपना PIN या OTP कभी साझा न करें।", ar: "لا تشارك PIN أو OTP أبدًا.", zh: "切勿分享你的 PIN 或 OTP。", ja: "PINやOTPを決して共有しないでください。", ru: "Никогда не сообщайте PIN или OTP.", fr: "Ne partagez jamais votre PIN ou OTP." },
  confidence: { hi: "विश्वास", ar: "الثقة", zh: "置信度", ja: "信頼度", ru: "Уверенность", fr: "Confiance" },
  shareText: { hi: "🛡️ LinkShield BD — दबाने से पहले लिंक जाँचें। नकली bKash/Nagad और स्कैम SMS पकड़ें। मुफ़्त, 8 भाषाएँ:", ar: "🛡️ LinkShield BD — تحقق من الرابط قبل الضغط. اكتشف bKash/Nagad المزيف ورسائل الاحتيال. مجاني، 8 لغات:", zh: "🛡️ LinkShield BD — 点开前先查链接。识别假 bKash/Nagad 和诈骗短信。免费，8 种语言：", ja: "🛡️ LinkShield BD — 開く前にリンクを確認。偽bKash/Nagadや詐欺SMSを見抜きます。無料、8言語：", ru: "🛡️ LinkShield BD — проверяйте ссылку перед нажатием. Ловите поддельные bKash/Nagad и мошеннические SMS. Бесплатно, 8 языков:", fr: "🛡️ LinkShield BD — vérifiez un lien avant de toucher. Détectez les faux bKash/Nagad et SMS d'arnaque. Gratuit, 8 langues :" }
};
function reportWord(key, lang, en, bn) {
  if (lang === "bn") return bn;
  if (lang === "en") return en;
  return (REPORT_I18N[key] && REPORT_I18N[key][lang]) || en;
}



globalThis.LinkShieldDetector = { checkUrl, defangUrl, urlAnatomy, confidenceFor, APP_VERSION, LANGS, LANG_ORDER, localizeLevel, localizeReason, localizeReasons };
