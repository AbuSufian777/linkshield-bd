// LinkShield BD - safety toolkit for students in Bangladesh.
// Tools run in the browser. Links/passwords never leave the device;
// only anonymous public usage totals are counted (opt-out in the app).
// History and language choice stay in localStorage on this device only.
// Bump on every release, together with VERSION + CACHE in sw.js and
// "version" in manifest.webmanifest — that is what triggers updates.
const APP_VERSION = "2.2.2";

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


const EXTRA_I18N = {"ar": {"langBtn": "العربية", "tagline": "مجموعة أدوات الأمان", "heroKicker": "التصيّد · رسائل الاحتيال · الفحص الجماعي · كلمات المرور · QR", "heroA": "تحقق من الرابط", "heroB": "قبل", "heroC": "أن تنقر.", "lede": "صُنع للطلاب الذين يتلقّون باستمرار روابط «مكافأة مجانية» و«منحة دراسية» على Messenger وWhatsApp. الصق الرابط هنا أولًا — عشر ثوانٍ قد تنقذ حسابك.", "pill1": "6 أدوات · صفحة واحدة", "pill2": "كاشف bKash / Nagad المزيّف", "pill3": "8 لغات", "pill4": "يعمل دون اتصال", "note": "▸ لا تغادر الروابط وكلمات المرور جهازك أبدًا. تُحسب فقط مجاميع مجهولة الهوية.", "t1tag": "فاحص التصيّد", "t1h": "هل هذا الرابط آمن؟", "t1p": "الصق رابطًا مشبوهًا، أو جرّب مثالًا على الاحتيال، أو امسح صورة رمز QR. نبحث عن العلامات التجارية المزيّفة، والتهجئات المشابهة، والروابط المختصرة، وتنزيلات التطبيقات، وحيل احتيال أخرى.", "urlPh": "مثال: bkash-bonus-free.example/claim", "check": "فحص الرابط →", "examples": "جرّب مثالًا على الاحتيال:", "ex1": "مكافأة bKash مزيّفة", "ex2": "منحة دراسية مزيّفة", "ex3": "رابط مختصر", "ex4": "bKash الحقيقي", "qr": "فحص صورة رمز QR", "qrNote": "حمّل لقطة شاشة لرمز QR أو الصقها. يُفحص الرابط الموجود بداخلها قبل أن تفتحه. (Chrome / Edge)", "copyReport": "نسخ التقرير", "shareReport": "مشاركة التقرير", "copied": "تم النسخ ✓", "shareApp": "↗ مشاركة", "linkCopied": "تم نسخ الرابط ✓", "history": "عمليات الفحص الأخيرة (على هذا الجهاز فقط)", "clearHistory": "مسح السجل", "noHistory": "لم يُفحص أي شيء بعد.", "t2tag": "مختبر كلمات المرور", "t2h": "قوة كلمة المرور", "t2p": "اكتب كلمة مرور لاختبارها. لن تغادر جهازك أبدًا.", "pwPh": "اكتب كلمة مرور", "show": "إظهار", "hide": "إخفاء", "gen": "إنشاء كلمة مرور قوية", "copy": "نسخ", "length": "الطول", "t3tag": "مجموعة أدوات فك الترميز", "t3h": "الترميز / فك الترميز", "t3p": "Base64 وhex وURL وROT13 وJWT وSHA-256. تذكّر: الترميز ليس تشفيرًا. يمكن لأي شخص فك ترميزه.", "codecPh": "الصق النص هنا", "run": "تشغيل →", "copyResult": "نسخ النتيجة", "codecError": "تعذّر فك ترميز ذلك. تحقق من الإدخال وحاول مرة أخرى.", "t4tag": "ابقَ آمنًا", "t4h": "قواعد أمان سريعة", "r1": "لا يطلب bKash / Nagad الحقيقي أبدًا رقم PIN أو OTP الخاص بك عبر رابط أو مكالمة.", "r2": "تحقق من النطاق حرفًا بحرف قبل تسجيل الدخول.", "r3": "فعّل التحقق بخطوتين لـ Gmail وFacebook.", "r4": "استخدم كلمة مرور مختلفة لكل حساب.", "footerA": "أنشأه", "footerC": "· CSE, United International University, Dhaka", "footerProfile": "ملف GitHub ↗", "footerRepo": "مستودع المشروع ↗", "footerB": "مفتوح المصدر · رخصة MIT", "risk": "درجة المخاطرة", "entropy": "نحو {n} بت من الإنتروبيا", "qrNone": "لم يُعثر على رمز QR في تلك الصورة.", "qrUnsupported": "لا يستطيع هذا المتصفح قراءة صور QR. جرّب Chrome على Android.", "skip": "تخطَّ إلى فاحص الروابط", "theme": "☀ هادئ", "themeDark": "🌙 داكن", "downloadApp": "⬇ تنزيل APK", "installApp": "⬇ تثبيت التطبيق", "openApp": "✓ فتح التطبيق", "downloadAgain": "لم يُنزَّل APK؟ إظهار الزر مرة أخرى", "installedTitle": "مثبّت بالفعل ✓", "installedIntro": "LinkShield BD مثبّت بالفعل على هذا الجهاز — لا حاجة لتثبيته مرة أخرى. انقر أيقونة LinkShield على شاشتك الرئيسية أو في قائمة تطبيقاتك لفتحه.", "installReset": "غير مثبّت؟ إظهار الزر مرة أخرى", "installTitle": "تثبيت LinkShield BD", "installIntro": "يعمل على Android وiPhone وWindows وMac وLinux. لا متجر تطبيقات، ولا ملف zip.", "installAndroid": "انقر ⬇ تنزيل APK في الأعلى، وافتح الملف الذي تم تنزيله، واسمح بالتثبيت من هذا المصدر مرة واحدة.", "installIos": "افتح في Safari ← مشاركة ← إضافة إلى الشاشة الرئيسية ← إضافة.", "installDesktop": "في Chrome أو Edge، انقر أيقونة التثبيت في شريط العنوان، أو القائمة ← تثبيت LinkShield BD.", "installOfflineB": "بعد التنزيل:", "installOffline": "بمجرد تنزيل APK أو تثبيت التطبيق، يختفي زر التنزيل في الأعلى — لا حاجة للتنزيل مرتين.", "installClose": "فهمت", "downloading": "جارٍ التحضير…", "updateReady": "✨ إصدار جديد من LinkShield BD جاهز.", "updateNow": "التحديث الآن", "updateLater": "لاحقًا", "checkUpdate": "↻ التحقق من التحديثات", "checkingUpdate": "جارٍ التحقق…", "updateLatest": "✓ أنت على أحدث إصدار (v{v}).", "updateFound": "✨ تم العثور على إصدار جديد — انقر التحديث الآن.", "updateNoNet": "لا يوجد إنترنت — اتصل وحاول مرة أخرى. ما زال التطبيق يعمل دون اتصال.", "updateFileNote": "هذه نسخة قديمة دون اتصال (v{v}). للحصول على أحدث إصدار، افتح الموقع المباشر أو التطبيق المثبّت.", "updateUnsupported": "تحتاج التحديثات إلى الموقع المباشر في متصفح. أنت على v{v}.", "downloadReport": "تنزيل .txt", "domainAgeNote": "ملاحظة: لا يمكن التحقق من عمر النطاق ومالكه دون اتصال — النطاق الجديد تمامًا علامة كلاسيكية على الاحتيال، لذا تحقق من المُرسل أيضًا.", "shortcutHint": "الاختصارات:", "shortcutCheck": "مربع الرابط", "shortcutMsg": "محلّل الرسائل", "shortcutLang": "اللغة", "tMsgTag": "رسالة احتيال + فحص جماعي", "tMsgH": "الصق رسالة SMS كاملة", "tMsgP": "تلقّيت رسالة SMS أو Messenger أو WhatsApp مشبوهة؟ الصق الرسالة كاملة. نستخرج كل رابط، ونفحص كل واحد، ونبحث عن حيل الضغط — الاستعجال، وإغراء الجوائز، وطلبات PIN/OTP، وانتحال الشخصية.", "msgPh": "مثال: تهانينا! ربحت مكافأة 5000 تاكا. طالب بها الآن: bkash-bonus-free.example/claim — أدخل رقم PIN الخاص بك", "analyzeMsg": "تحليل الرسالة →", "msgExample": "جرّب رسالة SMS احتيالية", "bulkH": "فحص جماعي للروابط (رابط واحد في كل سطر، حتى 20)", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "فحص كل الروابط →", "linksFound": "روابط وُجدت في الرسالة", "bulkSummary": "{n} روابط · مخاطرة عالية {h} · كن حذرًا {w} · يبدو جيدًا {o}", "noLinks": "لم يُعثر على روابط. الصق رابطًا واحدًا في كل سطر.", "chatTitle": "Shield Assistant", "chatSub": "اسأل، أو الصق رابطًا لفحصه", "chatPh": "الصق رابطًا أو اطرح سؤالًا…", "chatSend": "إرسال", "chatOpen": "الدردشة مع Shield Assistant", "chatClose": "إغلاق الدردشة", "chatHello": "مرحبًا! الصق أي رابط مشبوه هنا وسأفحصه. أو انقر سؤالًا أدناه.", "chipLink": "فحص رابط", "chipOtp": "أمان OTP", "chipBkash": "bKash مزيّف؟", "chipPw": "كلمة مرور قوية", "chipQr": "أمان QR", "statsTag": "مجاميع المجتمع · عامة", "statsH": "يستخدمه أشخاص مثلك", "statsP": "يرى الجميع المجاميع الثلاثة نفسها. لا يُرسَل أي اسم أو حساب أو معرّف جهاز أو بصمة — فقط عدّ +1. «المستخدمون» يعني المتصفحات/الأجهزة لأول مرة، لذا فهو تقريبي.", "statsUsers": "إجمالي المستخدمين (تقريبًا)", "statsOpens": "إجمالي مرات الفتح", "statsHours": "إجمالي وقت الاستخدام", "statsLoading": "جارٍ تحميل المجاميع…", "statsOffline": "تحتاج المجاميع إلى الإنترنت — ما زالت الأدوات تعمل دون اتصال."}, "hi": {"langBtn": "हिन्दी", "tagline": "सुरक्षा टूलकिट", "heroKicker": "फ़िशिंग · स्कैम SMS · बल्क जाँच · पासवर्ड · QR", "heroA": "टैप करने से पहले", "heroB": "लिंक", "heroC": "जाँचें।", "lede": "उन छात्रों के लिए बनाया गया है जिन्हें Messenger और WhatsApp पर बार-बार “फ़्री बोनस” और “छात्रवृत्ति” वाले लिंक मिलते हैं। पहले लिंक यहाँ डालें — दस सेकंड आपका अकाउंट बचा सकते हैं।", "pill1": "6 टूल · 1 पेज", "pill2": "फ़ेक bKash / Nagad पहचानकर्ता", "pill3": "8 भाषाएँ", "pill4": "ऑफ़लाइन काम करता है", "note": "▸ लिंक और पासवर्ड कभी आपके डिवाइस से बाहर नहीं जाते। केवल गुमनाम कुल संख्याएँ गिनी जाती हैं।", "t1tag": "फ़िशिंग चेकर", "t1h": "क्या यह लिंक सुरक्षित है?", "t1p": "कोई संदिग्ध लिंक डालें, स्कैम का उदाहरण आज़माएँ, या QR कोड की छवि स्कैन करें। हम फ़ेक ब्रांड, मिलती-जुलती स्पेलिंग, छोटे किए गए लिंक, ऐप डाउनलोड और अन्य स्कैम चालें खोजते हैं।", "urlPh": "जैसे bkash-bonus-free.example/claim", "check": "लिंक जाँचें →", "examples": "स्कैम का उदाहरण आज़माएँ:", "ex1": "फ़ेक bKash बोनस", "ex2": "फ़ेक छात्रवृत्ति", "ex3": "छोटा किया गया लिंक", "ex4": "असली bKash", "qr": "QR कोड की छवि जाँचें", "qrNote": "QR स्क्रीनशॉट अपलोड करें या पेस्ट करें। उसके अंदर का लिंक खोलने से पहले जाँचा जाता है। (Chrome / Edge)", "copyReport": "रिपोर्ट कॉपी करें", "shareReport": "रिपोर्ट शेयर करें", "copied": "कॉपी हो गया ✓", "shareApp": "↗ शेयर करें", "linkCopied": "लिंक कॉपी हो गया ✓", "history": "हाल की जाँचें (केवल इस डिवाइस पर)", "clearHistory": "इतिहास साफ़ करें", "noHistory": "अभी कुछ भी जाँचा नहीं गया है।", "t2tag": "पासवर्ड लैब", "t2h": "पासवर्ड की मज़बूती", "t2p": "परीक्षण के लिए पासवर्ड लिखें। यह कभी आपके डिवाइस से बाहर नहीं जाता।", "pwPh": "पासवर्ड लिखें", "show": "दिखाएँ", "hide": "छिपाएँ", "gen": "मज़बूत पासवर्ड बनाएँ", "copy": "कॉपी करें", "length": "लंबाई", "t3tag": "डीकोड टूलकिट", "t3h": "एनकोड / डीकोड", "t3p": "Base64, hex, URL, ROT13, JWT और SHA-256। याद रखें: एनकोडिंग एन्क्रिप्शन नहीं है। कोई भी इसे डीकोड कर सकता है।", "codecPh": "यहाँ टेक्स्ट डालें", "run": "चलाएँ →", "copyResult": "परिणाम कॉपी करें", "codecError": "इसे डीकोड नहीं किया जा सका। इनपुट जाँचकर फिर कोशिश करें।", "t4tag": "सुरक्षित रहें", "t4h": "त्वरित सुरक्षा नियम", "r1": "असली bKash / Nagad कभी लिंक या कॉल द्वारा आपका PIN या OTP नहीं माँगते।", "r2": "लॉग इन करने से पहले डोमेन को अक्षर-दर-अक्षर जाँचें।", "r3": "Gmail और Facebook के लिए 2-चरणीय सत्यापन चालू करें।", "r4": "हर अकाउंट के लिए अलग पासवर्ड इस्तेमाल करें।", "footerA": "बनाया है", "footerC": "· CSE, United International University, Dhaka", "footerProfile": "GitHub प्रोफ़ाइल ↗", "footerRepo": "प्रोजेक्ट रिपॉज़िटरी ↗", "footerB": "ओपन सोर्स · MIT लाइसेंस", "risk": "जोखिम स्कोर", "entropy": "लगभग {n} बिट एन्ट्रॉपी", "qrNone": "उस छवि में कोई QR कोड नहीं मिला।", "qrUnsupported": "यह ब्राउज़र QR छवियाँ नहीं पढ़ सकता। Android पर Chrome आज़माएँ।", "skip": "लिंक चेकर पर जाएँ", "theme": "☀ शांत", "themeDark": "🌙 डार्क", "downloadApp": "⬇ APK डाउनलोड करें", "installApp": "⬇ ऐप इंस्टॉल करें", "openApp": "✓ ऐप खोलें", "downloadAgain": "APK डाउनलोड नहीं हुआ? बटन फिर दिखाएँ", "installedTitle": "पहले से इंस्टॉल है ✓", "installedIntro": "LinkShield BD इस डिवाइस पर पहले से इंस्टॉल है — फिर से इंस्टॉल करने की ज़रूरत नहीं। इसे खोलने के लिए अपनी होम स्क्रीन या ऐप सूची में LinkShield आइकन पर टैप करें।", "installReset": "इंस्टॉल नहीं है? बटन फिर दिखाएँ", "installTitle": "LinkShield BD इंस्टॉल करें", "installIntro": "Android, iPhone, Windows, Mac और Linux पर काम करता है। कोई ऐप स्टोर नहीं, कोई zip फ़ाइल नहीं।", "installAndroid": "ऊपर ⬇ APK डाउनलोड करें पर टैप करें, डाउनलोड की गई फ़ाइल खोलें, और इस स्रोत से एक बार इंस्टॉल की अनुमति दें।", "installIos": "Safari में खोलें → Share → Add to Home Screen → Add।", "installDesktop": "Chrome या Edge में, एड्रेस बार में इंस्टॉल आइकन पर क्लिक करें, या मेनू → Install LinkShield BD।", "installOfflineB": "डाउनलोड के बाद:", "installOffline": "APK डाउनलोड हो जाने या ऐप इंस्टॉल हो जाने के बाद, ऊपर वाला डाउनलोड बटन गायब हो जाता है — दो बार डाउनलोड करने की ज़रूरत नहीं।", "installClose": "समझ गया", "downloading": "तैयार हो रहा है…", "updateReady": "✨ LinkShield BD का नया संस्करण तैयार है।", "updateNow": "अभी अपडेट करें", "updateLater": "बाद में", "checkUpdate": "↻ अपडेट जाँचें", "checkingUpdate": "जाँच हो रही है…", "updateLatest": "✓ आप नवीनतम संस्करण (v{v}) पर हैं।", "updateFound": "✨ नया संस्करण मिला — अभी अपडेट करें पर टैप करें।", "updateNoNet": "इंटरनेट नहीं है — कनेक्ट करके फिर कोशिश करें। ऐप ऑफ़लाइन भी काम करता है।", "updateFileNote": "यह पुरानी ऑफ़लाइन प्रति (v{v}) है। नवीनतम संस्करण के लिए लाइव साइट या इंस्टॉल किया गया ऐप खोलें।", "updateUnsupported": "अपडेट के लिए ब्राउज़र में लाइव साइट चाहिए। आप v{v} पर हैं।", "downloadReport": ".txt डाउनलोड करें", "domainAgeNote": "नोट: डोमेन की उम्र और मालिक ऑफ़लाइन नहीं जाँचे जा सकते — बिल्कुल नया डोमेन स्कैम का क्लासिक संकेत है, इसलिए भेजने वाले की भी पुष्टि करें।", "shortcutHint": "शॉर्टकट:", "shortcutCheck": "लिंक बॉक्स", "shortcutMsg": "संदेश विश्लेषक", "shortcutLang": "भाषा", "tMsgTag": "स्कैम संदेश + बल्क जाँच", "tMsgH": "पूरा SMS डालें", "tMsgP": "कोई संदिग्ध SMS, Messenger या WhatsApp संदेश मिला? पूरा संदेश डालें। हम हर लिंक निकालते हैं, हर एक की जाँच करते हैं, और दबाव वाली चालें खोजते हैं — जल्दबाज़ी, इनाम का लालच, PIN/OTP की माँग और नकली पहचान।", "msgPh": "जैसे बधाई हो! आपने 5000 टका बोनस जीता है। अभी दावा करें: bkash-bonus-free.example/claim — अपना PIN डालें", "analyzeMsg": "संदेश का विश्लेषण करें →", "msgExample": "स्कैम SMS आज़माएँ", "bulkH": "बल्क लिंक जाँच (प्रति पंक्ति एक लिंक, अधिकतम 20)", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "सभी लिंक जाँचें →", "linksFound": "संदेश में लिंक मिले", "bulkSummary": "{n} लिंक · उच्च जोखिम {h} · सावधान रहें {w} · ठीक लग रहा है {o}", "noLinks": "कोई लिंक नहीं मिला। प्रति पंक्ति एक लिंक डालें।", "chatTitle": "Shield Assistant", "chatSub": "पूछें, या जाँचने के लिए लिंक डालें", "chatPh": "लिंक डालें या सवाल पूछें…", "chatSend": "भेजें", "chatOpen": "Shield Assistant से चैट करें", "chatClose": "चैट बंद करें", "chatHello": "नमस्ते! कोई भी संदिग्ध लिंक यहाँ डालें और मैं उसकी जाँच करूँगा। या नीचे किसी सवाल पर टैप करें।", "chipLink": "लिंक जाँचें", "chipOtp": "OTP सुरक्षा", "chipBkash": "फ़ेक bKash?", "chipPw": "मज़बूत पासवर्ड", "chipQr": "QR सुरक्षा", "statsTag": "समुदाय कुल · सार्वजनिक", "statsH": "आप जैसे लोगों द्वारा इस्तेमाल किया गया", "statsP": "हर कोई वही तीन कुल संख्याएँ देखता है। कोई नाम, अकाउंट, डिवाइस ID या फ़िंगरप्रिंट नहीं भेजा जाता — केवल +1 गिनती। “उपयोगकर्ता” का मतलब पहली बार के ब्राउज़र/डिवाइस हैं, इसलिए यह अनुमानित है।", "statsUsers": "कुल उपयोगकर्ता (लगभग)", "statsOpens": "कुल बार खोला गया", "statsHours": "कुल इस्तेमाल का समय", "statsLoading": "कुल संख्याएँ लोड हो रही हैं…", "statsOffline": "कुल संख्याओं के लिए इंटरनेट चाहिए — टूल ऑफ़लाइन भी काम करते हैं।"}, "zh": {"langBtn": "中文", "tagline": "安全工具包", "heroKicker": "钓鱼链接 · 诈骗短信 · 批量检查 · 密码 · QR", "heroA": "检查链接", "heroB": "在你", "heroC": "点击之前。", "lede": "为不断在 Messenger 和 WhatsApp 上收到“免费奖金”和“奖学金”链接的学生而设计。先把链接粘贴到这里——十秒钟就能保护你的账户。", "pill1": "6个工具 · 1个页面", "pill2": "假冒 bKash / Nagad 检测器", "pill3": "支持8种语言", "pill4": "可离线使用", "note": "▸ 链接和密码绝不会离开你的设备。只统计匿名总数。", "t1tag": "钓鱼链接检查器", "t1h": "这个链接安全吗？", "t1p": "粘贴可疑链接、试试诈骗示例，或扫描二维码图片。我们会查找假冒品牌、相似拼写、短链接、应用下载和其他诈骗手法。", "urlPh": "例如 bkash-bonus-free.example/claim", "check": "检查链接 →", "examples": "试试诈骗示例：", "ex1": "假冒 bKash 奖金", "ex2": "假冒奖学金", "ex3": "短链接", "ex4": "真正的 bKash", "qr": "检查二维码图片", "qrNote": "上传或粘贴二维码截图。打开前会先检查其中的链接。(Chrome / Edge)", "copyReport": "复制报告", "shareReport": "分享报告", "copied": "已复制 ✓", "shareApp": "↗ 分享", "linkCopied": "链接已复制 ✓", "history": "最近的检查（仅在此设备上）", "clearHistory": "清除历史记录", "noHistory": "还没有检查任何内容。", "t2tag": "密码实验室", "t2h": "密码强度", "t2p": "输入密码进行测试。它绝不会离开你的设备。", "pwPh": "输入密码", "show": "显示", "hide": "隐藏", "gen": "生成强密码", "copy": "复制", "length": "长度", "t3tag": "解码工具包", "t3h": "编码 / 解码", "t3p": "Base64、hex、URL、ROT13、JWT 和 SHA-256。记住：编码不是加密。任何人都可以解码。", "codecPh": "在此处粘贴文本", "run": "运行 →", "copyResult": "复制结果", "codecError": "无法解码。请检查输入后重试。", "t4tag": "保持安全", "t4h": "快速安全规则", "r1": "真正的 bKash / Nagad 绝不会通过链接或电话索要你的 PIN 或 OTP。", "r2": "登录前逐字检查域名。", "r3": "为 Gmail 和 Facebook 开启两步验证。", "r4": "每个账户使用不同的密码。", "footerA": "制作者", "footerC": "· CSE，United International University，达卡", "footerProfile": "GitHub 个人主页 ↗", "footerRepo": "项目仓库 ↗", "footerB": "开源 · MIT 许可证", "risk": "风险分数", "entropy": "约 {n} 位熵", "qrNone": "该图片中未找到二维码。", "qrUnsupported": "此浏览器无法读取二维码图片。请在 Android 上试用 Chrome。", "skip": "跳转到链接检查器", "theme": "☀ 舒适", "themeDark": "🌙 深色", "downloadApp": "⬇ 下载 APK", "installApp": "⬇ 安装应用", "openApp": "✓ 打开应用", "downloadAgain": "APK 没有下载？再次显示按钮", "installedTitle": "已安装 ✓", "installedIntro": "LinkShield BD 已安装在此设备上——无需再次安装。点击主屏幕或应用列表中的 LinkShield 图标即可打开。", "installReset": "尚未安装？再次显示按钮", "installTitle": "安装 LinkShield BD", "installIntro": "可在 Android、iPhone、Windows、Mac 和 Linux 上使用。无需应用商店，无需 zip 文件。", "installAndroid": "点击顶部的 ⬇ 下载 APK，打开下载的文件，并允许一次从此来源安装。", "installIos": "在 Safari 中打开 → 分享 → 添加到主屏幕 → 添加。", "installDesktop": "在 Chrome 或 Edge 中，点击地址栏中的安装图标，或菜单 → 安装 LinkShield BD。", "installOfflineB": "下载后：", "installOffline": "下载 APK 或安装应用后，顶部的下载按钮会消失——无需下载两次。", "installClose": "知道了", "downloading": "正在准备…", "updateReady": "✨ LinkShield BD 的新版本已准备好。", "updateNow": "立即更新", "updateLater": "稍后", "checkUpdate": "↻ 检查更新", "checkingUpdate": "正在检查…", "updateLatest": "✓ 你使用的是最新版本 (v{v})。", "updateFound": "✨ 发现新版本——点击立即更新。", "updateNoNet": "没有网络——请连接后重试。应用仍可离线使用。", "updateFileNote": "这是较旧的离线副本 (v{v})。如需最新版本，请打开在线网站或已安装的应用。", "updateUnsupported": "更新需要浏览器中的在线网站。你当前使用的是 v{v}。", "downloadReport": "下载 .txt", "domainAgeNote": "注意：离线时无法检查域名年龄和所有者——全新域名是典型的诈骗迹象，因此也要核实发送者。", "shortcutHint": "快捷键：", "shortcutCheck": "链接框", "shortcutMsg": "消息分析器", "shortcutLang": "语言", "tMsgTag": "诈骗消息 + 批量检查", "tMsgH": "粘贴整条短信", "tMsgP": "收到可疑的短信、Messenger 或 WhatsApp 消息？粘贴完整消息。我们会提取每个链接，逐一检查，并查找施压手法——紧迫感、奖品诱饵、PIN/OTP 索要和冒充身份。", "msgPh": "例如：恭喜！你赢得了 5000 塔卡奖金。立即领取：bkash-bonus-free.example/claim — 输入你的 PIN", "analyzeMsg": "分析消息 →", "msgExample": "试试诈骗短信", "bulkH": "批量链接检查（每行一个链接，最多 20 个）", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "检查所有链接 →", "linksFound": "在消息中发现的链接", "bulkSummary": "{n} 个链接 · 高风险 {h} · 请小心 {w} · 看起来没问题 {o}", "noLinks": "未找到链接。每行粘贴一个链接。", "chatTitle": "Shield Assistant", "chatSub": "提问，或粘贴链接进行检查", "chatPh": "粘贴链接或提出问题…", "chatSend": "发送", "chatOpen": "与 Shield Assistant 聊天", "chatClose": "关闭聊天", "chatHello": "你好！在此粘贴任何可疑链接，我会检查它。或点击下方的问题。", "chipLink": "检查链接", "chipOtp": "OTP 安全", "chipBkash": "假冒 bKash？", "chipPw": "强密码", "chipQr": "QR 安全", "statsTag": "社区总数 · 公开", "statsH": "像你一样的人正在使用", "statsP": "每个人看到的都是相同的三个总数。不会发送姓名、账户、设备 ID 或指纹——只是 +1 计数。“用户”指首次使用的浏览器/设备，因此是近似值。", "statsUsers": "总用户数（约）", "statsOpens": "总打开次数", "statsHours": "总使用时间", "statsLoading": "正在加载总数…", "statsOffline": "总数需要网络——工具仍可离线使用。"}, "ja": {"langBtn": "日本語", "tagline": "安全ツールキット", "heroKicker": "フィッシング · 詐欺SMS · 一括チェック · パスワード · QR", "heroA": "リンクをチェック", "heroB": "タップする", "heroC": "前に。", "lede": "Messenger や WhatsApp で「無料ボーナス」や「奨学金」のリンクを何度も受け取る学生のために作りました。まずここにリンクを貼ってください — 10秒でアカウントを守れるかもしれません。", "pill1": "6つのツール · 1ページ", "pill2": "偽の bKash / Nagad 検出器", "pill3": "8言語対応", "pill4": "オフラインで使えます", "note": "▸ リンクやパスワードが端末の外に出ることはありません。匿名の合計数だけを数えます。", "t1tag": "フィッシングチェッカー", "t1h": "このリンクは安全ですか？", "t1p": "疑わしいリンクを貼るか、詐欺の例を試すか、QRコード画像をスキャンしてください。偽ブランド、似たスペル、短縮リンク、アプリのダウンロードなど、詐欺の手口を探します。", "urlPh": "例：bkash-bonus-free.example/claim", "check": "リンクをチェック →", "examples": "詐欺の例を試す：", "ex1": "偽の bKash ボーナス", "ex2": "偽の奨学金", "ex3": "短縮リンク", "ex4": "本物の bKash", "qr": "QRコード画像をチェック", "qrNote": "QRスクリーンショットをアップロードまたは貼り付けてください。中にあるリンクを開く前にチェックします。(Chrome / Edge)", "copyReport": "レポートをコピー", "shareReport": "レポートを共有", "copied": "コピーしました ✓", "shareApp": "↗ 共有", "linkCopied": "リンクをコピーしました ✓", "history": "最近のチェック（この端末のみ）", "clearHistory": "履歴を消去", "noHistory": "まだ何もチェックしていません。", "t2tag": "パスワードラボ", "t2h": "パスワードの強さ", "t2p": "パスワードを入力してテストしてください。端末の外に出ることはありません。", "pwPh": "パスワードを入力", "show": "表示", "hide": "非表示", "gen": "強いパスワードを生成", "copy": "コピー", "length": "長さ", "t3tag": "デコードツールキット", "t3h": "エンコード / デコード", "t3p": "Base64、hex、URL、ROT13、JWT、SHA-256。覚えておいてください：エンコードは暗号化ではありません。誰でもデコードできます。", "codecPh": "ここにテキストを貼り付け", "run": "実行 →", "copyResult": "結果をコピー", "codecError": "デコードできませんでした。入力を確認して、もう一度お試しください。", "t4tag": "安全のために", "t4h": "すばやい安全ルール", "r1": "本物の bKash / Nagad がリンクや電話で PIN や OTP を聞くことは決してありません。", "r2": "ログイン前にドメインを1文字ずつ確認してください。", "r3": "Gmail と Facebook の2段階認証をオンにしてください。", "r4": "アカウントごとに違うパスワードを使ってください。", "footerA": "作成", "footerC": "· CSE、United International University、ダッカ", "footerProfile": "GitHub プロフィール ↗", "footerRepo": "プロジェクトリポジトリ ↗", "footerB": "オープンソース · MIT ライセンス", "risk": "リスクスコア", "entropy": "約 {n} ビットのエントロピー", "qrNone": "その画像にQRコードが見つかりませんでした。", "qrUnsupported": "このブラウザではQR画像を読めません。Android の Chrome をお試しください。", "skip": "リンクチェッカーへスキップ", "theme": "☀ 穏やか", "themeDark": "🌙 ダーク", "downloadApp": "⬇ APKをダウンロード", "installApp": "⬇ アプリをインストール", "openApp": "✓ アプリを開く", "downloadAgain": "APKがダウンロードされませんでしたか？ボタンをもう一度表示", "installedTitle": "インストール済み ✓", "installedIntro": "LinkShield BD はすでにこの端末にインストールされています。再度インストールする必要はありません。ホーム画面またはアプリ一覧の LinkShield アイコンをタップして開いてください。", "installReset": "インストールされていませんか？ボタンをもう一度表示", "installTitle": "LinkShield BD をインストール", "installIntro": "Android、iPhone、Windows、Mac、Linux で使えます。アプリストアも zip ファイルも不要です。", "installAndroid": "上部の ⬇ APKをダウンロード をタップし、ダウンロードしたファイルを開いて、このソースからのインストールを1回許可してください。", "installIos": "Safari で開く → 共有 → ホーム画面に追加 → 追加。", "installDesktop": "Chrome または Edge で、アドレスバーのインストールアイコンをクリックするか、メニュー → LinkShield BD をインストール を選んでください。", "installOfflineB": "ダウンロード後：", "installOffline": "APKをダウンロードするかアプリをインストールすると、上部のダウンロードボタンは消えます。2回ダウンロードする必要はありません。", "installClose": "わかりました", "downloading": "準備中…", "updateReady": "✨ LinkShield BD の新しいバージョンが用意できました。", "updateNow": "今すぐ更新", "updateLater": "後で", "checkUpdate": "↻ アップデートを確認", "checkingUpdate": "確認中…", "updateLatest": "✓ 最新バージョン (v{v}) を使っています。", "updateFound": "✨ 新しいバージョンが見つかりました — 今すぐ更新 をタップしてください。", "updateNoNet": "インターネットがありません — 接続してもう一度お試しください。アプリはオフラインでも使えます。", "updateFileNote": "これは古いオフラインコピー (v{v}) です。最新バージョンは、ライブサイトまたはインストール済みアプリを開いてください。", "updateUnsupported": "アップデートにはブラウザのライブサイトが必要です。現在は v{v} です。", "downloadReport": ".txt をダウンロード", "domainAgeNote": "注意：ドメインの年齢や所有者はオフラインでは確認できません — 新しいドメインは典型的な詐欺のサインなので、送信者も確認してください。", "shortcutHint": "ショートカット：", "shortcutCheck": "リンク欄", "shortcutMsg": "メッセージ分析", "shortcutLang": "言語", "tMsgTag": "詐欺メッセージ + 一括チェック", "tMsgH": "SMS全体を貼り付け", "tMsgP": "疑わしいSMS、Messenger、WhatsApp のメッセージが来ましたか？メッセージ全体を貼り付けてください。すべてのリンクを抽出して1つずつチェックし、緊急性、賞品の誘い、PIN/OTP の要求、なりすましといった圧力の手口を探します。", "msgPh": "例：おめでとうございます！5000タカのボーナスが当選しました。今すぐ受け取り：bkash-bonus-free.example/claim — PINを入力してください", "analyzeMsg": "メッセージを分析 →", "msgExample": "詐欺SMSを試す", "bulkH": "一括リンクチェック（1行に1リンク、最大20件）", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "すべてのリンクをチェック →", "linksFound": "メッセージに見つかったリンク", "bulkSummary": "{n} 件のリンク · 高リスク {h} · 注意 {w} · 問題なさそう {o}", "noLinks": "リンクが見つかりません。1行に1つリンクを貼り付けてください。", "chatTitle": "Shield Assistant", "chatSub": "質問するか、リンクを貼ってチェック", "chatPh": "リンクを貼るか質問してください…", "chatSend": "送信", "chatOpen": "Shield Assistant とチャット", "chatClose": "チャットを閉じる", "chatHello": "こんにちは！疑わしいリンクをここに貼ってください。チェックします。下の質問をタップしても大丈夫です。", "chipLink": "リンクをチェック", "chipOtp": "OTPの安全", "chipBkash": "偽の bKash？", "chipPw": "強いパスワード", "chipQr": "QRの安全", "statsTag": "コミュニティ合計 · 公開", "statsH": "あなたのような人が使っています", "statsP": "全員が同じ3つの合計を見ます。名前、アカウント、端末ID、フィンガープリントは送信されません — +1 のカウントだけです。「ユーザー」は初めてのブラウザ／端末を意味するので、概数です。", "statsUsers": "ユーザー総数（概算）", "statsOpens": "開いた回数の合計", "statsHours": "使用時間の合計", "statsLoading": "合計を読み込み中…", "statsOffline": "合計にはインターネットが必要です — ツールはオフラインでも使えます。"}, "ru": {"langBtn": "Русский", "tagline": "Набор инструментов безопасности", "heroKicker": "Фишинг · Мошеннические SMS · Массовая проверка · Пароли · QR", "heroA": "Проверьте ссылку", "heroB": "прежде чем", "heroC": "нажать.", "lede": "Создано для студентов, которым в Messenger и WhatsApp постоянно присылают ссылки про «бесплатный бонус» и «стипендию». Сначала вставьте ссылку сюда — десять секунд могут спасти ваш аккаунт.", "pill1": "6 инструментов · 1 страница", "pill2": "Детектор поддельных bKash / Nagad", "pill3": "8 языков", "pill4": "Работает офлайн", "note": "▸ Ссылки и пароли никогда не покидают ваше устройство. Считаются только анонимные итоги.", "t1tag": "Проверка на фишинг", "t1h": "Безопасна ли эта ссылка?", "t1p": "Вставьте подозрительную ссылку, попробуйте пример мошенничества или проверьте изображение QR-кода. Мы ищем поддельные бренды, похожие написания, сокращённые ссылки, загрузки приложений и другие мошеннические приёмы.", "urlPh": "например, bkash-bonus-free.example/claim", "check": "Проверить ссылку →", "examples": "Попробуйте пример мошенничества:", "ex1": "Поддельный бонус bKash", "ex2": "Поддельная стипендия", "ex3": "Сокращённая ссылка", "ex4": "Настоящий bKash", "qr": "Проверить изображение QR-кода", "qrNote": "Загрузите или вставьте скриншот QR-кода. Ссылка внутри будет проверена до того, как вы её откроете. (Chrome / Edge)", "copyReport": "Копировать отчёт", "shareReport": "Поделиться отчётом", "copied": "Скопировано ✓", "shareApp": "↗ Поделиться", "linkCopied": "Ссылка скопирована ✓", "history": "Недавние проверки (только на этом устройстве)", "clearHistory": "Очистить историю", "noHistory": "Пока ничего не проверялось.", "t2tag": "Лаборатория паролей", "t2h": "Надёжность пароля", "t2p": "Введите пароль, чтобы проверить его. Он никогда не покидает ваше устройство.", "pwPh": "Введите пароль", "show": "Показать", "hide": "Скрыть", "gen": "Сгенерировать надёжный пароль", "copy": "Копировать", "length": "Длина", "t3tag": "Набор для декодирования", "t3h": "Кодирование / декодирование", "t3p": "Base64, hex, URL, ROT13, JWT и SHA-256. Помните: кодирование — это не шифрование. Декодировать может любой.", "codecPh": "Вставьте текст сюда", "run": "Выполнить →", "copyResult": "Копировать результат", "codecError": "Не удалось декодировать. Проверьте ввод и попробуйте снова.", "t4tag": "Оставайтесь в безопасности", "t4h": "Краткие правила безопасности", "r1": "Настоящие bKash / Nagad никогда не просят ваш PIN или OTP по ссылке или по телефону.", "r2": "Перед входом проверяйте домен по буквам.", "r3": "Включите двухэтапную проверку для Gmail и Facebook.", "r4": "Используйте отдельный пароль для каждого аккаунта.", "footerA": "Автор:", "footerC": "· CSE, United International University, Дакка", "footerProfile": "Профиль на GitHub ↗", "footerRepo": "Репозиторий проекта ↗", "footerB": "Открытый исходный код · лицензия MIT", "risk": "оценка риска", "entropy": "примерно {n} бит энтропии", "qrNone": "QR-код на этом изображении не найден.", "qrUnsupported": "Этот браузер не может читать изображения QR-кодов. Попробуйте Chrome на Android.", "skip": "Перейти к проверке ссылок", "theme": "☀ Спокойная", "themeDark": "🌙 Тёмная", "downloadApp": "⬇ Скачать APK", "installApp": "⬇ Установить приложение", "openApp": "✓ Открыть приложение", "downloadAgain": "APK не скачался? Показать кнопку снова", "installedTitle": "Уже установлено ✓", "installedIntro": "LinkShield BD уже установлен на этом устройстве — устанавливать снова не нужно. Нажмите значок LinkShield на главном экране или в списке приложений, чтобы открыть его.", "installReset": "Не установлено? Показать кнопку снова", "installTitle": "Установить LinkShield BD", "installIntro": "Работает на Android, iPhone, Windows, Mac и Linux. Без магазина приложений и без zip-файла.", "installAndroid": "Нажмите ⬇ Скачать APK вверху, откройте скачанный файл и один раз разрешите установку из этого источника.", "installIos": "Откройте в Safari → Поделиться → На экран «Домой» → Добавить.", "installDesktop": "В Chrome или Edge нажмите значок установки в адресной строке или меню → Установить LinkShield BD.", "installOfflineB": "После скачивания:", "installOffline": "Как только APK скачан или приложение установлено, верхняя кнопка скачивания исчезает — скачивать дважды не нужно.", "installClose": "Понятно", "downloading": "Подготовка…", "updateReady": "✨ Готова новая версия LinkShield BD.", "updateNow": "Обновить сейчас", "updateLater": "Позже", "checkUpdate": "↻ Проверить обновления", "checkingUpdate": "Проверка…", "updateLatest": "✓ У вас последняя версия (v{v}).", "updateFound": "✨ Найдена новая версия — нажмите «Обновить сейчас».", "updateNoNet": "Нет интернета — подключитесь и попробуйте снова. Приложение по-прежнему работает офлайн.", "updateFileNote": "Это старая офлайн-копия (v{v}). Чтобы получить новейшую версию, откройте живой сайт или установленное приложение.", "updateUnsupported": "Для обновлений нужен живой сайт в браузере. У вас версия v{v}.", "downloadReport": "Скачать .txt", "domainAgeNote": "Примечание: возраст и владельца домена нельзя проверить офлайн — совершенно новый домен является классическим признаком мошенничества, поэтому проверяйте также отправителя.", "shortcutHint": "Сочетания клавиш:", "shortcutCheck": "поле ссылки", "shortcutMsg": "анализатор сообщений", "shortcutLang": "язык", "tMsgTag": "Мошенническое сообщение + массовая проверка", "tMsgH": "Вставьте всё SMS", "tMsgP": "Получили подозрительное SMS или сообщение в Messenger или WhatsApp? Вставьте сообщение целиком. Мы извлечём каждую ссылку, проверим каждую и поищем приёмы давления — срочность, приманку с призом, запросы PIN/OTP и выдачу себя за другого.", "msgPh": "например, Поздравляем! Вы выиграли бонус 5000 така. Получите сейчас: bkash-bonus-free.example/claim — введите свой PIN", "analyzeMsg": "Анализировать сообщение →", "msgExample": "Попробовать мошенническое SMS", "bulkH": "Массовая проверка ссылок (по одной ссылке в строке, до 20)", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "Проверить все ссылки →", "linksFound": "ссылок найдено в сообщении", "bulkSummary": "{n} ссылок · высокий риск {h} · будьте осторожны {w} · выглядит нормально {o}", "noLinks": "Ссылки не найдены. Вставьте по одной ссылке в строке.", "chatTitle": "Shield Assistant", "chatSub": "Спросите или вставьте ссылку для проверки", "chatPh": "Вставьте ссылку или задайте вопрос…", "chatSend": "Отправить", "chatOpen": "Чат с Shield Assistant", "chatClose": "Закрыть чат", "chatHello": "Здравствуйте! Вставьте сюда любую подозрительную ссылку, и я её проверю. Или нажмите вопрос ниже.", "chipLink": "Проверить ссылку", "chipOtp": "Безопасность OTP", "chipBkash": "Поддельный bKash?", "chipPw": "Надёжный пароль", "chipQr": "Безопасность QR", "statsTag": "Итоги сообщества · публично", "statsH": "Этим пользуются люди, такие как вы", "statsP": "Все видят одни и те же три итога. Имя, аккаунт, идентификатор устройства или отпечаток не отправляются — только подсчёты +1. «Пользователи» означает браузеры/устройства, зашедшие впервые, поэтому это приблизительно.", "statsUsers": "всего пользователей (прибл.)", "statsOpens": "всего открытий", "statsHours": "всего времени использования", "statsLoading": "Загрузка итогов…", "statsOffline": "Для итогов нужен интернет — инструменты по-прежнему работают офлайн."}, "fr": {"langBtn": "Français", "tagline": "Boîte à outils de sécurité", "heroKicker": "Hameçonnage · SMS frauduleux · Vérification en lot · Mots de passe · QR", "heroA": "Vérifiez un lien", "heroB": "avant", "heroC": "de cliquer.", "lede": "Conçu pour les étudiants qui reçoivent sans cesse des liens « bonus gratuit » et « bourse » sur Messenger et WhatsApp. Collez d'abord le lien ici — dix secondes peuvent sauver votre compte.", "pill1": "6 outils · 1 page", "pill2": "Détecteur de faux bKash / Nagad", "pill3": "8 langues", "pill4": "Fonctionne hors ligne", "note": "▸ Les liens et les mots de passe ne quittent jamais votre appareil. Seuls des totaux anonymes sont comptés.", "t1tag": "Vérificateur d'hameçonnage", "t1h": "Ce lien est-il sûr ?", "t1p": "Collez un lien suspect, essayez un exemple d'arnaque ou vérifiez l'image d'un code QR. Nous recherchons les fausses marques, les orthographes ressemblantes, les liens raccourcis, les téléchargements d'applications et d'autres astuces d'arnaque.", "urlPh": "par ex. bkash-bonus-free.example/claim", "check": "Vérifier le lien →", "examples": "Essayez un exemple d'arnaque :", "ex1": "Faux bonus bKash", "ex2": "Fausse bourse", "ex3": "Lien raccourci", "ex4": "Vrai bKash", "qr": "Vérifier l'image d'un code QR", "qrNote": "Téléversez ou collez une capture d'écran de QR. Le lien qu'elle contient est vérifié avant que vous l'ouvriez. (Chrome / Edge)", "copyReport": "Copier le rapport", "shareReport": "Partager le rapport", "copied": "Copié ✓", "shareApp": "↗ Partager", "linkCopied": "Lien copié ✓", "history": "Vérifications récentes (uniquement sur cet appareil)", "clearHistory": "Effacer l'historique", "noHistory": "Rien n'a encore été vérifié.", "t2tag": "Laboratoire de mots de passe", "t2h": "Solidité du mot de passe", "t2p": "Saisissez un mot de passe pour le tester. Il ne quitte jamais votre appareil.", "pwPh": "Saisissez un mot de passe", "show": "Afficher", "hide": "Masquer", "gen": "Générer un mot de passe solide", "copy": "Copier", "length": "Longueur", "t3tag": "Boîte à outils de décodage", "t3h": "Encoder / décoder", "t3p": "Base64, hex, URL, ROT13, JWT et SHA-256. N'oubliez pas : encoder n'est pas chiffrer. Tout le monde peut décoder.", "codecPh": "Collez le texte ici", "run": "Lancer →", "copyResult": "Copier le résultat", "codecError": "Impossible de décoder cela. Vérifiez la saisie et réessayez.", "t4tag": "Restez en sécurité", "t4h": "Règles de sécurité rapides", "r1": "Les vrais bKash / Nagad ne demandent jamais votre PIN ou OTP par lien ou par appel.", "r2": "Vérifiez le domaine lettre par lettre avant de vous connecter.", "r3": "Activez la validation en deux étapes pour Gmail et Facebook.", "r4": "Utilisez un mot de passe différent pour chaque compte.", "footerA": "Créé par", "footerC": "· CSE, United International University, Dhaka", "footerProfile": "Profil GitHub ↗", "footerRepo": "Dépôt du projet ↗", "footerB": "Open source · licence MIT", "risk": "score de risque", "entropy": "environ {n} bits d'entropie", "qrNone": "Aucun code QR trouvé dans cette image.", "qrUnsupported": "Ce navigateur ne peut pas lire les images de QR. Essayez Chrome sur Android.", "skip": "Aller au vérificateur de liens", "theme": "☀ Calme", "themeDark": "🌙 Sombre", "downloadApp": "⬇ Télécharger l'APK", "installApp": "⬇ Installer l'application", "openApp": "✓ Ouvrir l'application", "downloadAgain": "L'APK ne s'est pas téléchargé ? Afficher à nouveau le bouton", "installedTitle": "Déjà installé ✓", "installedIntro": "LinkShield BD est déjà installé sur cet appareil — inutile de l'installer à nouveau. Touchez l'icône LinkShield sur votre écran d'accueil ou dans votre liste d'applications pour l'ouvrir.", "installReset": "Pas installé ? Afficher à nouveau le bouton", "installTitle": "Installer LinkShield BD", "installIntro": "Fonctionne sur Android, iPhone, Windows, Mac et Linux. Pas de boutique d'applications, pas de fichier zip.", "installAndroid": "Touchez ⬇ Télécharger l'APK en haut, ouvrez le fichier téléchargé et autorisez une fois l'installation depuis cette source.", "installIos": "Ouvrez dans Safari → Partager → Sur l'écran d'accueil → Ajouter.", "installDesktop": "Dans Chrome ou Edge, cliquez sur l'icône d'installation dans la barre d'adresse, ou menu → Installer LinkShield BD.", "installOfflineB": "Après le téléchargement :", "installOffline": "Une fois l'APK téléchargé ou l'application installée, le bouton de téléchargement en haut disparaît — inutile de télécharger deux fois.", "installClose": "Compris", "downloading": "Préparation…", "updateReady": "✨ Une nouvelle version de LinkShield BD est prête.", "updateNow": "Mettre à jour maintenant", "updateLater": "Plus tard", "checkUpdate": "↻ Vérifier les mises à jour", "checkingUpdate": "Vérification…", "updateLatest": "✓ Vous utilisez la dernière version (v{v}).", "updateFound": "✨ Nouvelle version trouvée — touchez Mettre à jour maintenant.", "updateNoNet": "Pas d'internet — connectez-vous et réessayez. L'application fonctionne toujours hors ligne.", "updateFileNote": "Il s'agit d'une ancienne copie hors ligne (v{v}). Pour la version la plus récente, ouvrez le site en ligne ou l'application installée.", "updateUnsupported": "Les mises à jour nécessitent le site en ligne dans un navigateur. Vous êtes sur la v{v}.", "downloadReport": "Télécharger .txt", "domainAgeNote": "Remarque : l'âge et le propriétaire du domaine ne peuvent pas être vérifiés hors ligne — un domaine tout nouveau est un signe classique d'arnaque, vérifiez donc aussi l'expéditeur.", "shortcutHint": "Raccourcis :", "shortcutCheck": "champ du lien", "shortcutMsg": "analyseur de messages", "shortcutLang": "langue", "tMsgTag": "Message frauduleux + vérification en lot", "tMsgH": "Collez tout le SMS", "tMsgP": "Vous avez reçu un SMS suspect ou un message Messenger ou WhatsApp ? Collez le message entier. Nous extrayons chaque lien, vérifions chacun et recherchons les tactiques de pression — urgence, appât de prix, demandes de PIN/OTP et usurpation d'identité.", "msgPh": "par ex. Félicitations ! Vous avez gagné un bonus de 5000 taka. Réclamez-le maintenant : bkash-bonus-free.example/claim — saisissez votre PIN", "analyzeMsg": "Analyser le message →", "msgExample": "Essayer un SMS frauduleux", "bulkH": "Vérification de liens en lot (un lien par ligne, jusqu'à 20)", "bulkPh": "bkash-bonus-free.example/claim\nwww.bkash.com\nbit.ly/3abcXYZ", "bulkBtn": "Vérifier tous les liens →", "linksFound": "liens trouvés dans le message", "bulkSummary": "{n} liens · risque élevé {h} · soyez prudent {w} · semble correct {o}", "noLinks": "Aucun lien trouvé. Collez un lien par ligne.", "chatTitle": "Shield Assistant", "chatSub": "Posez une question ou collez un lien pour le vérifier", "chatPh": "Collez un lien ou posez une question…", "chatSend": "Envoyer", "chatOpen": "Discuter avec Shield Assistant", "chatClose": "Fermer le chat", "chatHello": "Bonjour ! Collez ici n'importe quel lien suspect et je le vérifierai. Ou touchez une question ci-dessous.", "chipLink": "Vérifier un lien", "chipOtp": "Sécurité OTP", "chipBkash": "Faux bKash ?", "chipPw": "Mot de passe solide", "chipQr": "Sécurité QR", "statsTag": "Totaux de la communauté · publics", "statsH": "Utilisé par des gens comme vous", "statsP": "Tout le monde voit les mêmes trois totaux. Aucun nom, compte, identifiant d'appareil ou empreinte n'est envoyé — seulement des compteurs +1. « Utilisateurs » désigne les navigateurs/appareils venus pour la première fois, c'est donc approximatif.", "statsUsers": "utilisateurs au total (approx.)", "statsOpens": "ouvertures au total", "statsHours": "temps d'utilisation total", "statsLoading": "Chargement des totaux…", "statsOffline": "Les totaux nécessitent internet — les outils fonctionnent toujours hors ligne."}};
Object.assign(EXTRA_I18N.hi,{qrChoose:"📷 QR छवि चुनें",qrSelected:"चुना गया: ",qrReading:"QR छवि पढ़ी जा रही है…"});Object.assign(EXTRA_I18N.ar,{qrChoose:"📷 اختر صورة QR",qrSelected:"تم الاختيار: ",qrReading:"جارٍ قراءة صورة QR…"});Object.assign(EXTRA_I18N.zh,{qrChoose:"📷 选择二维码图片",qrSelected:"已选择：",qrReading:"正在读取二维码图片…"});Object.assign(EXTRA_I18N.ja,{qrChoose:"📷 QR画像を選ぶ",qrSelected:"選択済み：",qrReading:"QR画像を読み取り中…"});Object.assign(EXTRA_I18N.ru,{qrChoose:"📷 Выбрать изображение QR",qrSelected:"Выбрано: ",qrReading:"Чтение изображения QR…"});Object.assign(EXTRA_I18N.fr,{qrChoose:"📷 Choisir l'image QR",qrSelected:"Sélectionné : ",qrReading:"Lecture de l'image QR…"});
Object.assign(EXTRA_I18N.hi,{qrCamera:"📸 कैमरे से स्कैन करें",qrCameraClose:"✕ कैमरा बंद करें",qrCameraStarting:"कैमरा खुल रहा है… अनुमति माँगी जाए तो Allow करें।",qrCameraScanning:"कैमरा चालू है — इसे QR कोड की ओर रखें।",qrCameraDenied:"कैमरा अनुमति नहीं दी गई। ब्राउज़र/ऐप सेटिंग में कैमरा Allow करें, या QR छवि चुनें।",qrCameraNoCamera:"इस डिवाइस पर उपयोग योग्य कैमरा नहीं मिला। QR छवि चुनें।",qrCameraUnsupported:"इस ब्राउज़र में सीधे कैमरे से QR स्कैन समर्थित नहीं है। Android पर Chrome आज़माएँ, या QR छवि चुनें।",qrCameraFound:"QR कोड मिला — अंदर का लिंक जाँचा जा रहा है…"});
Object.assign(EXTRA_I18N.ar,{qrCamera:"📸 امسح بالكاميرا",qrCameraClose:"✕ أغلق الكاميرا",qrCameraStarting:"جارٍ فتح الكاميرا… اسمح بإذن الكاميرا إذا طُلب.",qrCameraScanning:"الكاميرا تعمل — وجّهها إلى رمز QR.",qrCameraDenied:"تم رفض إذن الكاميرا. اسمح بالكاميرا من إعدادات المتصفح/التطبيق، أو اختر صورة QR.",qrCameraNoCamera:"لم يتم العثور على كاميرا قابلة للاستخدام في هذا الجهاز. اختر صورة QR.",qrCameraUnsupported:"مسح QR مباشرة بالكاميرا غير مدعوم في هذا المتصفح. جرّب Chrome على Android، أو اختر صورة QR.",qrCameraFound:"تم العثور على رمز QR — جارٍ فحص الرابط بالداخل…"});
Object.assign(EXTRA_I18N.zh,{qrCamera:"📸 用相机扫描",qrCameraClose:"✕ 关闭相机",qrCameraStarting:"正在打开相机…如有提示，请允许相机权限。",qrCameraScanning:"相机已开启 — 请对准二维码。",qrCameraDenied:"相机权限被拒绝。请在浏览器/应用设置中允许相机，或选择二维码图片。",qrCameraNoCamera:"此设备上没有可用的相机。请选择二维码图片。",qrCameraUnsupported:"此浏览器不支持直接用相机扫描二维码。请在 Android 上使用 Chrome，或选择二维码图片。",qrCameraFound:"已找到二维码 — 正在检查其中的链接…"});
Object.assign(EXTRA_I18N.ja,{qrCamera:"📸 カメラでスキャン",qrCameraClose:"✕ カメラを閉じる",qrCameraStarting:"カメラを開いています…求められたらカメラ許可をAllowしてください。",qrCameraScanning:"カメラがオンです — QRコードに向けてください。",qrCameraDenied:"カメラ許可が拒否されました。ブラウザ/アプリ設定でカメラを許可するか、QR画像を選んでください。",qrCameraNoCamera:"このデバイスで使えるカメラが見つかりません。QR画像を選んでください。",qrCameraUnsupported:"このブラウザではカメラでのQRスキャンに対応していません。AndroidのChromeを使うか、QR画像を選んでください。",qrCameraFound:"QRコードが見つかりました — 中のリンクを確認しています…"});
Object.assign(EXTRA_I18N.ru,{qrCamera:"📸 Сканировать камерой",qrCameraClose:"✕ Закрыть камеру",qrCameraStarting:"Открываем камеру… разрешите доступ к камере, если появится запрос.",qrCameraScanning:"Камера включена — наведите её на QR-код.",qrCameraDenied:"Доступ к камере запрещён. Разрешите камеру в настройках браузера/приложения или выберите изображение QR.",qrCameraNoCamera:"На этом устройстве не найдено доступной камеры. Выберите изображение QR.",qrCameraUnsupported:"Прямое сканирование QR камерой не поддерживается в этом браузере. Попробуйте Chrome на Android или выберите изображение QR.",qrCameraFound:"QR-код найден — проверяем ссылку внутри…"});
Object.assign(EXTRA_I18N.fr,{qrCamera:"📸 Scanner avec la caméra",qrCameraClose:"✕ Fermer la caméra",qrCameraStarting:"Ouverture de la caméra… autorisez la caméra si demandé.",qrCameraScanning:"La caméra est activée — pointez-la vers un code QR.",qrCameraDenied:"L’autorisation caméra a été refusée. Autorisez la caméra dans les réglages du navigateur/de l’app, ou choisissez une image QR.",qrCameraNoCamera:"Aucune caméra utilisable trouvée sur cet appareil. Choisissez une image QR.",qrCameraUnsupported:"Le scan QR direct par caméra n’est pas pris en charge dans ce navigateur. Essayez Chrome sur Android, ou choisissez une image QR.",qrCameraFound:"Code QR trouvé — vérification du lien à l’intérieur…"});
Object.assign(EXTRA_I18N.hi,{"qr": "यह QR असली है या धोखाधड़ी?", "qrNote": "कैमरा खोलकर QR की ओर रखें, या उसकी फोटो अपलोड करें। खोलने, लॉगिन या भुगतान से पहले हम दिखाकर जाँचेंगे कि यह कहाँ ले जाता है। QR असली दिखते हुए भी नकली साइट छिपा सकता है, इसलिए पहले परिणाम देखें।", "qrChoose": "🖼️ QR फोटो अपलोड करें", "qrCamera": "📸 कैमरा खोलकर QR स्कैन करें", "qrSafe": "✅ QR का गंतव्य असली लगता है — जोखिम {n}/100। फिर भी भुगतान से पहले नाम और राशि मिलाएँ।", "qrWarn": "⚠️ सावधान: यह QR असली नहीं भी हो सकता — जोखिम {n}/100। खोलने या भुगतान से पहले भेजने वाले/दुकान की जाँच करें।", "qrBad": "🚨 संभवतः नकली/धोखाधड़ी QR — जोखिम {n}/100। इसे न खोलें, लॉगिन न करें और भुगतान न करें।", "qrText": "⚠️ इस QR में वेबसाइट लिंक नहीं है, इसलिए यहाँ मालिक असली है या नहीं साबित नहीं हो सकता। ऊपर डिकोड किया गया पाठ पढ़ें और भुगतान से पहले आधिकारिक ऐप में दुकान का नाम, खाता और राशि मिलाएँ।"});
Object.assign(EXTRA_I18N.ar,{"qr": "هل رمز QR هذا حقيقي أم احتيال؟", "qrNote": "افتح الكاميرا ووجّهها إلى QR، أو حمّل صورته. سنكشف ونتحقق من وجهته قبل أن تفتحه أو تسجّل الدخول أو تدفع. قد يبدو QR حقيقيًا بينما يخفي موقعًا مزيفًا، لذا تحقق من النتيجة أولًا.", "qrChoose": "🖼️ حمّل صورة QR", "qrCamera": "📸 افتح الكاميرا وامسح QR", "qrSafe": "✅ وجهة QR تبدو حقيقية — المخاطرة {n}/100. مع ذلك أكّد الاسم والمبلغ قبل الدفع.", "qrWarn": "⚠️ تنبيه: قد لا يكون QR هذا حقيقيًا — المخاطرة {n}/100. تحقق من المرسل/المتجر قبل الفتح أو الدفع.", "qrBad": "🚨 يُرجح أنه QR مزيف/احتيالي — المخاطرة {n}/100. لا تفتحه ولا تسجّل الدخول ولا تدفع.", "qrText": "⚠️ لا يحتوي QR هذا على رابط موقع، لذا لا يمكن إثبات مالكه هنا. اقرأ المحتوى المفكوك أعلاه وأكّد اسم المتجر والحساب والمبلغ في التطبيق الرسمي قبل الدفع."});
Object.assign(EXTRA_I18N.zh,{"qr": "这个二维码是真的还是诈骗？", "qrNote": "打开相机对准二维码，或上传它的照片。我们会在你打开、登录或付款前揭示并检查它通向哪里。二维码看起来像真的，也可能隐藏假网站，所以请先看结果。", "qrChoose": "🖼️ 上传二维码照片", "qrCamera": "📸 打开相机扫描二维码", "qrSafe": "✅ 二维码目的地看起来是真的 — 风险 {n}/100。付款前仍请确认名称和金额。", "qrWarn": "⚠️ 注意：这个二维码可能不是真的 — 风险 {n}/100。打开或付款前请核实发送者/商家。", "qrBad": "🚨 很可能是假/诈骗二维码 — 风险 {n}/100。不要打开、登录或付款。", "qrText": "⚠️ 这个二维码不包含网站链接，因此无法在这里证明其所有者。请阅读上方解码内容，并在付款前在官方应用中确认商家名称、账户和金额。"});
Object.assign(EXTRA_I18N.ja,{"qr": "このQRは本物ですか、詐欺ですか？", "qrNote": "カメラを開いてQRに向けるか、写真をアップロードしてください。開く・ログイン・支払いの前に、行き先を表示して確認します。QRは本物らしく見えても偽サイトを隠すことがあるため、まず結果を確認してください。", "qrChoose": "🖼️ QR写真をアップロード", "qrCamera": "📸 カメラを開いてQRをスキャン", "qrSafe": "✅ QRの行き先は本物らしく見えます — リスク {n}/100。支払い前に名前と金額を必ず確認してください。", "qrWarn": "⚠️ 注意：このQRは本物でない可能性があります — リスク {n}/100。開く・支払う前に送信者/店舗を確認してください。", "qrBad": "🚨 偽物/詐欺QRの可能性が高いです — リスク {n}/100。開かず、ログインせず、支払わないでください。", "qrText": "⚠️ このQRにはウェブサイトのリンクがないため、ここでは所有者を証明できません。上のデコード内容を読み、支払い前に公式アプリで店舗名・口座・金額を確認してください。"});
Object.assign(EXTRA_I18N.ru,{"qr": "Этот QR настоящий или мошеннический?", "qrNote": "Откройте камеру и наведите её на QR или загрузите его фото. Мы покажем и проверим, куда он ведёт, до открытия, входа или оплаты. QR может выглядеть настоящим и скрывать поддельный сайт, поэтому сначала посмотрите результат.", "qrChoose": "🖼️ Загрузить фото QR", "qrCamera": "📸 Открыть камеру и сканировать QR", "qrSafe": "✅ Назначение QR выглядит настоящим — риск {n}/100. Всё равно подтвердите имя и сумму перед оплатой.", "qrWarn": "⚠️ Осторожно: этот QR может быть ненастоящим — риск {n}/100. Проверьте отправителя/магазин перед открытием или оплатой.", "qrBad": "🚨 Вероятно, поддельный/мошеннический QR — риск {n}/100. Не открывайте его, не входите и не платите.", "qrText": "⚠️ В этом QR нет ссылки на сайт, поэтому здесь нельзя доказать его владельца. Прочитайте расшифрованное содержимое выше и перед оплатой подтвердите название магазина, счёт и сумму в официальном приложении."});
Object.assign(EXTRA_I18N.fr,{"qr": "Ce QR est-il authentique ou frauduleux ?", "qrNote": "Ouvrez la caméra et pointez-la vers le QR, ou téléversez sa photo. Nous révélerons et vérifierons sa destination avant ouverture, connexion ou paiement. Un QR peut sembler authentique tout en cachant un faux site : vérifiez d’abord le résultat.", "qrChoose": "🖼️ Téléverser une photo du QR", "qrCamera": "📸 Ouvrir la caméra et scanner le QR", "qrSafe": "✅ La destination du QR semble authentique — risque {n}/100. Confirmez quand même le nom et le montant avant de payer.", "qrWarn": "⚠️ Attention : ce QR n’est peut-être pas authentique — risque {n}/100. Vérifiez l’expéditeur/le commerçant avant d’ouvrir ou de payer.", "qrBad": "🚨 QR probablement faux/frauduleux — risque {n}/100. Ne l’ouvrez pas, ne vous connectez pas et ne payez pas.", "qrText": "⚠️ Ce QR ne contient pas de lien de site web, donc son propriétaire ne peut pas être prouvé ici. Lisez le contenu décodé ci-dessus et confirmez le nom du commerçant, le compte et le montant dans l’application officielle avant de payer."});

// Plain-text report a student can paste into a family group chat.
function buildReport(input, r, lang) {
  const extra = r.defanged ? ["Defanged: "+r.defanged, reportWord("confidence",lang,"Confidence","আত্মবিশ্বাস")+": "+(r.confidence||"medium")+" (advisory, never a guarantee)", r.anatomy?("Parts: "+r.anatomy.scheme+" | "+r.anatomy.host+" | "+r.anatomy.path):""] : [];
  const lines = ["🛡️ LinkShield BD " + reportWord("report",lang,"report","রিপোর্ট"),
    reportWord("link",lang,"Link","লিংক") + ": " + input,
    reportWord("result",lang,"Result","ফলাফল") + ": " + localizeLevel(r.level,lang,r.levelBn) + " — " + reportWord("risk",lang,"risk","ঝুঁকি") + " " + r.score + "/100",
    ...extra, ...localizeReasons(r,lang).map(x => "• " + x),
    reportWord("neverPin",lang,"Never share your PIN or OTP.","PIN বা OTP কাউকে দেবেন না।")];
  return lines.join("\n");
}

// Share the app itself (top + footer buttons). Always the live link,
// even from the APK / offline copy, so friends land on the newest page.
const SITE_URL = "https://abusufian777.github.io/linkshield-bd/";
function buildSharePayload(lang) {
  return {
    title: "LinkShield BD",
    text: lang === "bn"
      ? "🛡️ LinkShield BD — ট্যাপ করার আগে লিংক যাচাই করুন, ভুয়া bKash/Nagad ও প্রতারণার SMS ধরুন। ফ্রি, ৮ ভাষা:"
      : lang === "en"
      ? "🛡️ LinkShield BD — check a link before you tap. Catch fake bKash/Nagad and scam SMS. Free, 8 languages:"
      : REPORT_I18N.shareText[lang],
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
  { score: 40, re: /(seed phrase|mnemonic|private key|secret phrase)/i,
    en: "It asks for a crypto seed phrase / private key. No real bot, wallet or support team ever needs it — whoever has it owns the wallet.",
    bn: "এতে ক্রিপ্টো সিড ফ্রেজ / প্রাইভেট কী চাওয়া হচ্ছে। আসল বট, ওয়ালেট বা সাপোর্ট টিমের এটি কখনো লাগে না — যার কাছে এটি, ওয়ালেট তারই।" },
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
  const head = ["🛡️ LinkShield BD " + reportWord("report",lang,"bulk report","বাল্ক রিপোর্ট"),
    bulk.items.length + " · " + localizeLevel("High risk",lang,"বেশি ঝুঁকি") + " " + bulk.high +
    " · " + localizeLevel("Be careful",lang,"সাবধান") + " " + bulk.warn +
    " · " + localizeLevel("Looks okay",lang,"ঠিক আছে") + " " + bulk.ok];
  return [...head,
    ...bulk.items.map(i => "- [" + i.result.score + "/100 " +
      localizeLevel(i.result.level,lang,i.result.levelBn) + "] " + i.url),
    reportWord("neverPin",lang,"Never share your PIN or OTP.","PIN বা OTP কাউকে দেবেন না।")].join("\n");
}

function buildMessageReport(text, r, lang) {
  return ["🛡️ LinkShield BD " + reportWord("report",lang,"message report","মেসেজ রিপোর্ট"),
    reportWord("result",lang,"Result","ফলাফল") + ": " + localizeLevel(r.level,lang,r.levelBn) + " - " + r.score + "/100",
    ...localizeReasons(r,lang).map(x => "• " + x),
    ...r.links.map(l => "- [" + l.result.score + "/100] " + l.url),
    reportWord("neverPin",lang,"Never share your PIN or OTP.","PIN বা OTP কাউকে দেবেন না।")].join("\n");
}


// ---- Shield Assistant chatbot (pure, rule-based, no external API) ----
// Answers common safety questions in English/Bangla/Banglish, and any
// link pasted into the chat is run through the same checker as the page.
const CHAT_INTENTS = [
  { re: /telegram|টেলিগ্রাম/i,
    en: "Real Telegram links use t.me, telegram.me or telegram.org. A bot name ending in 'bot' is normal and not a scam by itself — but no bot ever needs your OTP, password or crypto seed phrase. Check the verified badge inside the Telegram app; paste the link here and I will check it.",
    bn: "আসল Telegram লিংক t.me, telegram.me বা telegram.org ব্যবহার করে। 'bot' দিয়ে শেষ হওয়া বটের নাম স্বাভাবিক, নিজে থেকে প্রতারণা নয় — তবে কোনো বটেরই আপনার OTP, পাসওয়ার্ড বা ক্রিপ্টো সিড ফ্রেজ লাগে না। Telegram অ্যাপে verified badge দেখুন; লিংকটি এখানে বসালে আমি যাচাই করে দেব।" },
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

// ---- Shield Assistant general answers: safe maths + small talk ----
// Tiny recursive-descent calculator (no eval): + - * / % parentheses,
// decimals, Bangla digits (০-৯), × ÷, and "a% of b". Anything else is
// rejected, so chat text can never run as code.
function evalMath(raw) {
  let t = String(raw || "")
    .replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d))
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, "")
    .toLowerCase()
    .replace(/what is|calculate|how much is|equals?|কত হয়|কত|হিসাব করো|যোগফল/g, " ")
    .replace(/[=?]/g, " ").trim();
  const pct = t.match(/^(-?[\d.]+)\s*%\s*(of|এর)\s*(-?[\d.]+)$/);
  if (pct) return { expr: pct[1] + "% of " + pct[3], value: parseFloat(pct[1]) / 100 * parseFloat(pct[3]) };
  t = t.replace(/(\d)\s*x\s*(\d)/g, "$1*$2").replace(/\s+/g, "");
  if (!/^[0-9+\-*/().%]+$/.test(t) || !/[+\-*/%]/.test(t.slice(1))) return null;
  let i = 0;
  function parseExpr() {
    let v = parseTerm();
    while (t[i] === "+" || t[i] === "-") { const op = t[i++]; const r = parseTerm(); v = op === "+" ? v + r : v - r; }
    return v;
  }
  function parseTerm() {
    let v = parseFactor();
    while (t[i] === "*" || t[i] === "/" || t[i] === "%") {
      const op = t[i++]; const r = parseFactor();
      v = op === "*" ? v * r : op === "/" ? v / r : v % r;
    }
    return v;
  }
  function parseFactor() {
    if (t[i] === "-") { i++; return -parseFactor(); }
    if (t[i] === "+") { i++; return parseFactor(); }
    if (t[i] === "(") { i++; const v = parseExpr(); if (t[i] !== ")") throw 0; i++; return v; }
    const m = t.slice(i).match(/^\d*\.?\d+/);
    if (!m) throw 0;
    i += m[0].length;
    return parseFloat(m[0]);
  }
  try {
    const v = parseExpr();
    if (i !== t.length || !isFinite(v)) return null;
    return { expr: t.replace(/\*/g, " × ").replace(/\//g, " ÷ ").replace(/([+\-%])/g, " $1 "),
             value: Math.round(v * 1e10) / 1e10 };
  } catch (e) { return null; }
}
function generalChatReply(input, bn) {
  const math = evalMath(input);
  if (math) return "🧮 " + math.expr + " = " + math.value;
  const t = input.toLowerCase();
  if (/how are you|kemon acho|কেমন আছো|কেমন আছেন/.test(t))
    return bn ? "আমি ভালো আছি, ধন্যবাদ! 😊 লিংক যাচাই, যোগ-বিয়োগ, বা নিরাপত্তা নিয়ে কিছু জিজ্ঞেস করুন।"
              : "I am doing well, thanks! 😊 Ask me to check a link, do some maths, or about online safety.";
  if (/what.*(date|day is it)|today.*date|আজ.*তারিখ|আজ কী বার/.test(t)) {
    const d = new Date();
    return "📅 " + d.toLocaleDateString(bn ? "bn-BD" : "en-GB",
      { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  if (/what.*time|কয়টা বাজে|সময় কত/.test(t))
    return "🕐 " + new Date().toLocaleTimeString(bn ? "bn-BD" : "en-GB",
      { hour: "numeric", minute: "2-digit" });
  if (/joke|funny|কৌতুক|হাসির/.test(t)) {
    const jokes = bn ? [
      "😄 ফিশিং লিংক কেন সবসময় তাড়াহুড়া করে? কারণ সে জানে, ভাবলেই ধরা পড়বে!",
      "😄 কম্পিউটার কেন ডাক্তারের কাছে গেল? ভাইরাস ধরেছিল!",
      "😄 পাসওয়ার্ড কেন জিমে যায়? শক্তিশালী হতে!",
      "😄 ওয়াই-ফাই কেন লজ্জা পেল? সবাই তার পাসওয়ার্ড জানে!",
      "😄 হ্যাকার কেন সিঁড়ি ব্যবহার করে না? সে উইন্ডোজ দিয়ে ঢোকে!",
      "😄 ফোন কেন হাসছিল? কেউ তাকে টিকল অ্যাপ পাঠিয়েছিল!",
      "😄 কীবোর্ড কেন ঘুমাতে পারল না? তার অনেকগুলো শিফট ছিল!",
      "😄 স্ক্যামার কেন গণিতে দুর্বল? সে শুধু অন্যের টাকা গুনতে জানে!",
      "😄 রাউটার আর কম্পিউটারের ঝগড়া কেন? কানেকশন ছিল না!",
      "😄 অ্যান্টিভাইরাস কেন এত জনপ্রিয়? সে সবাইকে বাঁচায়!",
      "😄 স্ক্যামার বলল, 'অভিনন্দন! আপনি ১০ লাখ টাকা জিতেছেন!' আমি বললাম, 'ভাই, আগে ১০ টাকা বিকাশ করে প্রমাণ দেন!'",
      "😄 আমার পাসওয়ার্ড 'incorrect' — ভুলে গেলে সাইট নিজেই বলে দেয়: Your password is incorrect!",
      "😄 OTP চাইতে আসা স্ক্যামারকে বললাম, 'আমার OTP হলো ৪২০' — সে এখনো হিসাব মেলাচ্ছে!",
      "😄 ফ্রি iPhone-এর লিংকে ক্লিক করে দেখি — ফ্রি শুধু আফসোসটা!",
      "😄 হ্যাকার আমার অ্যাকাউন্টে ঢুকে নিজেই লগ আউট করে গেছে — পাসওয়ার্ড এতই কঠিন, সে-ই ভুলে গেছে!",
      "😄 Wi-Fi পাঁচ মিনিট বন্ধ ছিল, পরিবারের সাথে কথা বলতে হলো — ওরা তো বেশ ভালো মানুষ!",
      "😄 আমার মস্তিষ্কে অনেকগুলো tab খোলা, কোনটায় গান বাজছে বুঝতেছি না!",
      "😄 ব্যাটারি ১% আমাকে আশা সম্পর্কে বইয়ের চেয়ে বেশি শিখিয়েছে!",
      "😄 প্রিন্টার শুধু তখনই কাজ করে যখন কেউ দেখে না — বড্ড লাজুক!",
      "😄 আমি অলস না, আমি sleep mode-এ আছি!",
      "😄 রাউটার restart দিলাম, এখন পুরো পরিবার ভাবছে আমি genius!",
      "😄 Ctrl+Z হলো আমাদের বানানো সবচেয়ে কাছের time travel!",
      "😄 আমার password শক্তিশালী, কিন্তু আমার স্মৃতি না!",
      "😄 কফি আগে, troubleshooting পরে!",
      "😄 ল্যাপটপের fan-এর শব্দ শুনে মনে হয় এখনই উড়াল দেবে — আমিও ready!",
      "😄 Terms and Conditions: সবচেয়ে লম্বা লেখা, কেউ পড়ে না, সবাই agree করে!",
      "😄 মাউস সারাদিন কাজ করে, তবু সবাই তাকে টেনে নিয়ে যায়!",
      "😄 USB কেন এত insecure? কোন দিকে ঢুকবে সে নিজেও জানে না!",
      "😄 ফোন ঘুমায় না কেন? আরো একটা notification বাকি থাকে!",
      "😄 আমার code-এ bug নাই, ওগুলো random feature!",
      "😄 স্ক্যামার: 'আপনি জিতেছেন!' আমি: 'ভাই, আগে নিজে জিতেন, তারপর আমাকে দিয়েন!'",
      "😄 ফ্রি অফার দেখলেই মন বলে — এটা ফ্রি না, এটা ফাঁদ!",
      "😄 লিংকে ক্লিক করার আগে তিনবার ভাবো — একবার মাথা, একবার মন, একবার Shield Assistant!",
      "😄 OTP শেয়ার করা মানে নিজের ঘরের চাবি অপরিচিতকে দেওয়া — তারপর বলা, চোর কেমনে ঢুকলো!",
      "😄 'শুধু আজকের জন্য অফার' — স্ক্যামারের আজ কখনো শেষ হয় না!",
      "😄 পাসওয়ার্ড 123456 দিলে হ্যাকারও হেসে বলে — ধন্যবাদ ভাই!",
      "😄 অজানা নম্বর থেকে 'আমি ব্যাংক থেকে বলছি' — ব্যাংক কখনো OTP চায় না, স্ক্যামার চায়!",
      "😄 QR স্ক্যানের আগে দেখো কোথায় যাচ্ছে — টাকা যাওয়ার পর আফসোস ফ্রি!"
    ] : [
      "😄 Why do phishing links always rush you? Because they know you would spot them if you stopped to think!",
      "😄 Why did the computer go to the doctor? It caught a virus!",
      "😄 Why does a password go to the gym? To become strong!",
      "😄 Why was the Wi-Fi embarrassed? Everyone knew its password!",
      "😄 Why do hackers never use stairs? They come through Windows!",
      "😄 Why was the phone laughing? Someone sent it a tickle app!",
      "😄 Why could the keyboard not sleep? It had too many shifts!",
      "😄 Why are scammers bad at maths? They only count other people's money!",
      "😄 Why did the router fight with the computer? There was no connection!",
      "😄 Why is antivirus so popular? It saves everyone!",
      "😄 A scammer said, 'You won 10 lakh taka!' I said, 'Bro, first send me 10 taka as proof!'",
      "😄 My password is 'incorrect' — when I forget it, the site itself tells me: Your password is incorrect!",
      "😄 The OTP scammer asked for my code. I said 420 — he is still doing the maths!",
      "😄 I clicked the free iPhone link. The only free thing was the regret!",
      "😄 A hacker got into my account and logged himself out — my password was so hard, even he forgot it!",
      "😄 Wi-Fi went down for five minutes, so I talked to my family. They seem nice!",
      "😄 My brain has too many tabs open and one of them is playing music!",
      "😄 One percent battery taught me more about hope than any book!",
      "😄 The printer only works when nobody is watching. It is shy!",
      "😄 I am not lazy, I am just in sleep mode!",
      "😄 I restarted the router and now the whole family thinks I am a genius!",
      "😄 Ctrl+Z is the closest thing to time travel we have built!",
      "😄 My password is strong. My memory is not!",
      "😄 Coffee first, troubleshooting second!",
      "😄 My laptop fan sounds ready for takeoff — honestly, same!",
      "😄 Terms and conditions: the longest document nobody read and everybody agreed to!",
      "😄 Why is the mouse always tired? It works all day and still gets dragged around!",
      "😄 Why is the USB stick so insecure? It never knows which way to go in!",
      "😄 Why does the smartphone never sleep? One more notification to finish!",
      "😄 My code has no bugs, it just develops random features!",
      "😄 Scammer: 'You won!' Me: 'Bro, win something yourself first, then give me!'",
      "😄 Every free offer whispers — this is not free, this is a trap!",
      "😄 Think three times before clicking — head, heart, and Shield Assistant!",
      "😄 Sharing your OTP is giving your house key to a stranger, then asking how the thief got in!",
      "😄 'Offer valid only today' — a scammer's today never ends!",
      "😄 Password 123456 makes even the hacker smile and say thanks!",
      "😄 'I am calling from the bank' — banks never ask for OTP, scammers do!",
      "😄 Check where a QR goes before scanning — regret after paying is free!"
    ];
    let i = Math.floor(Math.random() * jokes.length);
    if (jokes.length > 1 && i === chatReply._lastJoke) i = (i + 1) % jokes.length;
    chatReply._lastJoke = i;
    return jokes[i];
  }
  if (/capital of bangladesh|বাংলাদেশের রাজধানী/.test(t))
    return bn ? "বাংলাদেশের রাজধানী ঢাকা।" : "The capital of Bangladesh is Dhaka.";
  if (/weather|আবহাওয়া/.test(t))
    return bn ? "আমি অফলাইনে চলি, তাই লাইভ আবহাওয়া জানি না। আবহাওয়ার অ্যাপ বা bmd.gov.bd দেখুন।"
              : "I run offline, so I do not know live weather. Check a weather app or bmd.gov.bd.";
  return null;
}

// Opt-in improvement sharing: ONLY the anonymous category of a chat
// question is counted (+1), never the words, links or name. Default
// OFF; the toggle in the chat panel explains this before enabling.
function chatCategory(text) {
  const t = String(text || "");
  if (extractUrls(t).length) return "link";
  if (evalMath(t)) return "maths";
  if (/\bqr\b|কিউআর/i.test(t)) return "qr";
  if (/otp|pin|ওটিপি/i.test(t)) return "otp";
  if (/bkash|nagad|বিকাশ|নগদ/i.test(t)) return "bkash";
  if (/password|পাসওয়ার্ড/i.test(t)) return "password";
  if (/telegram|টেলিগ্রাম/i.test(t)) return "telegram";
  if (/scholarship|stipend|উপবৃত্তি/i.test(t)) return "scholarship";
  if (/hack|হ্যাক/i.test(t)) return "hacked";
  if (/joke|কৌতুক/i.test(t)) return "joke";
  return "other";
}

function chatReply(text, lang) {
  const bn = lang === "bn"; // intents: bn/en native, other langs use EN text + localized link verdicts
  const input = String(text || "").trim();
  if (!input) return bn ? "কিছু লিখুন, অথবা একটি লিংক বসান।" : "Type something, or paste a link.";
  if (/a[\s._-]*b[\s._-]*u[\s._-]*s[\s._-]*u[\s._-]*f[\s._-]*i[\s._-]*a[\s._-]*n/i.test(input)) {
    const msgs = {
      en: "👋 Abu Sufian — creator of LinkShield BD.\nHe feels more comfortable talking online than face to face. It is better not to message him. Kindly follow him on Facebook, or ⭐ star one of your favourite projects on GitHub in his profile.",
      bn: "👋 Abu Sufian — LinkShield BD-এর নির্মাতা।\nতিনি সামনাসামনি কথা বলার চেয়ে অনলাইনে কথা বলতে বেশি স্বাচ্ছন্দ্যবোধ করেন। সবচেয়ে ভালো হয় তাকে মেসেজ না দেওয়া। দয়া করে তার Facebook ফলো করুন, অথবা GitHub-এ তার প্রোফাইলে নিজের পছন্দের কোনো একটি প্রজেক্টে ⭐ Star দিন।",
      hi: "👋 Abu Sufian — LinkShield BD के निर्माता।\nवह आमने-सामने बात करने से ज़्यादा ऑनलाइन बात करने में सहज महसूस करते हैं। उन्हें संदेश न भेजना ही बेहतर है। कृपया उन्हें Facebook पर फ़ॉलो करें, या GitHub पर उनकी प्रोफ़ाइल में अपने पसंदीदा किसी प्रोजेक्ट को ⭐ Star दें।",
      ar: "👋 Abu Sufian — منشئ LinkShield BD.\nيشعر براحة أكبر في التحدث عبر الإنترنت مقارنة بالحديث وجهًا لوجه. من الأفضل عدم مراسلته. تفضّل بمتابعته على Facebook، أو ضع ⭐ نجمة لأحد مشاريعك المفضلة في ملفه على GitHub.",
      zh: "👋 Abu Sufian — LinkShield BD 的创建者。\n他在线聊天比面对面交谈更自在。最好不要给他发消息。请在 Facebook 上关注他，或在他的 GitHub 主页为你喜欢的一个项目点 ⭐ Star。",
      ja: "👋 Abu Sufian — LinkShield BD の作成者。\n対面で話すより、オンラインで話す方が気楽に感じています。メッセージを送らない方がよいでしょう。Facebook でフォローするか、GitHub のプロフィールでお気に入りのプロジェクトに ⭐ Star を付けてください。",
      ru: "👋 Abu Sufian — создатель LinkShield BD.\nЕму комфортнее общаться онлайн, чем лично. Лучше не писать ему сообщения. Подпишитесь на него в Facebook или поставьте ⭐ звезду одному из ваших любимых проектов в его профиле на GitHub.",
      fr: "👋 Abu Sufian — créateur de LinkShield BD.\nIl se sent plus à l'aise pour discuter en ligne qu'en face à face. Il vaut mieux ne pas lui envoyer de message. Suivez-le gentiment sur Facebook, ou mettez une ⭐ étoile à l'un de vos projets préférés sur son profil GitHub."
    };
    return (msgs[lang] || msgs.en)
      + "\n📘 Facebook: https://facebook.com/abu.sufian.0007"
      + "\n💼 LinkedIn: https://www.linkedin.com/in/abu-sufian-cse"
      + "\n🐙 GitHub: https://github.com/AbuSufian777";
  }
  const links = extractUrls(input);
  if (links.length) {
    const lines = links.slice(0, 3).map(u => {
      const r = checkUrl(u);
      const top = localizeReasons(r, lang).slice(0, 2).map(x => "• " + x).join("\n");
      return "🔗 " + u + "\n" +
        localizeLevel(r.level, lang, r.levelBn) + " — " + r.score + "/100" + (top ? "\n" + top : "");
    });
    const worst = Math.max(...links.map(u => checkUrl(u).score));
    const advice = worst >= 60
      ? (bn ? "⛔ এই লিংক খুলবেন না, PIN/OTP দেবেন না।" : "⛔ Do not open this link and never enter your PIN/OTP.")
      : worst >= 30
        ? (bn ? "⚠️ সাবধান — অফিসিয়াল অ্যাপ/সাইট থেকে নিজে যাচাই করুন।" : "⚠️ Be careful — verify yourself from the official app/site.")
        : (bn ? "✅ বড় কোনো ঝুঁকির লক্ষণ পাইনি, তবু প্রেরক যাচাই করুন।" : "✅ No big warning signs found, still verify the sender.");
    return lines.join("\n\n") + "\n\n" + advice;
  }
  const general = generalChatReply(input, bn);
  if (general) return general;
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
      pill1: "6 tools · 1 page", pill2: "Fake bKash / Nagad detector", pill3: "8 languages", pill4: "Works offline",
      note: "▸ Links and passwords never leave your device. Only anonymous totals are counted.",
      t1tag: "Phishing checker", t1h: "Is this link safe?",
      t1p: "Paste a suspicious link, try a scam example, or scan a QR code image. We look for fake brands, look-alike spellings, shortened links, app downloads and other scam tricks.",
      urlPh: "e.g. bkash-bonus-free.example/claim", check: "Check link →",
      examples: "Try a scam example:", ex1: "Fake bKash bonus", ex2: "Fake scholarship", ex3: "Shortened link", ex4: "Real bKash",
      qr: "Is this QR genuine or a scam?", qrNote: "Open the camera and point it at the QR, or upload its photo. We reveal and check where it leads before you open, log in, or pay. A QR can look genuine while hiding a fake site, so check the result first.",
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
      qrChoose: "🖼️ Upload QR photo", qrSelected: "Selected: ", qrReading: "Reading QR image…", qrNone: "No QR code found in that image.", qrUnsupported: "This browser cannot read QR images. Try Chrome on Android.",
      qrCamera: "📸 Open camera & scan QR", qrCameraClose: "✕ Close camera",
      qrCameraStarting: "Opening camera… allow camera permission if asked.",
      qrCameraScanning: "Camera is on — hold it steady over the QR. We will check where it leads before opening anything.",
      qrCameraDenied: "Camera permission was denied. Allow camera access in your browser/app settings, or choose a QR image instead.",
      qrCameraNoCamera: "No usable camera was found on this device. Choose a QR image instead.",
      qrCameraUnsupported: "Direct camera QR scanning is not supported in this browser. Try Chrome on Android, or choose a QR image instead.",
      qrCameraFound: "QR found — checking where it really leads…",
      qrSafe: "✅ QR destination looks genuine — risk {n}/100. Still confirm the name and amount before paying.",
      qrWarn: "⚠️ Caution: this QR may not be genuine — risk {n}/100. Verify the sender/merchant before opening or paying.",
      qrBad: "🚨 Likely fake/scam QR — risk {n}/100. Do not open it, log in, or pay.",
      qrOpenSettings: "⚙️ Open app settings & allow camera",
      notifyBtn: "🔔 Enable update notifications", notifyOn: "🔔 Update notifications on ✓", notifyDenied: "Notifications are blocked — allow them in app/browser settings.", notifyUpdateApp: "Update the LinkShield APK first, then tap this button again.",
      qrText: "⚠️ This QR does not contain a website link, so its owner cannot be proved here. Read the decoded content above and confirm the merchant name, account, and amount in the official app before paying.",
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
      chatPrivacy: "\uD83D\uDD12 Your words stay on your device. Sharing below is off unless you turn it on \u2014 then only anonymous question categories are counted, never your words or links.",
      chatShareNote: "Help improve Shield Assistant: share only the anonymous category of your question (e.g. \u201cQR\u201d, \u201cmaths\u201d) \u2014 never your words, links or name. Off unless you turn it on.", chatShareOn: "On \u2713", chatShareOff: "Off",
      chipLink: "Check a link", chipOtp: "OTP safety", chipBkash: "Fake bKash?",
      chipPw: "Strong password", chipQr: "QR safety", chipMath: "🧮 Maths quiz", chipJoke: "😄 Tell a joke",
      statsTag: "Community totals · public", statsH: "Used by people like you",
      statsP: "Everyone sees the same three totals. No name, account, device ID or fingerprint is sent — just +1 counts. \u201CUsers\u201D means first-time browsers/devices, so it is approximate.",
      statsUsers: "total users (approx.)", statsOpens: "total opens", statsHours: "total time used",
      statsLoading: "Loading totals\u2026", statsOffline: "Totals need internet — the tools still work offline.",
      },
    bn: { langBtn: "English", tagline: "নিরাপত্তা টুলকিট", heroKicker: "ফিশিং · পাসওয়ার্ড · এনকোডিং · QR",
      heroA: "লিংক যাচাই করুন", heroB: "ট্যাপ করার", heroC: "আগেই।",
      lede: "Messenger আর WhatsApp-এ যারা বারবার “ফ্রি বোনাস” আর “স্কলারশিপ” লিংক পান, তাদের জন্য। আগে লিংকটি এখানে বসান — দশ সেকেন্ডেই অ্যাকাউন্ট বাঁচতে পারে।",
      pill1: "৬টি টুল · ১ পেজ", pill2: "ভুয়া bKash / Nagad শনাক্তকারী", pill3: "৮ ভাষা", pill4: "অফলাইনে চলে",
      note: "▸ লিংক ও পাসওয়ার্ড আপনার ডিভাইস ছেড়ে যায় না। শুধু নামহীন মোট সংখ্যা গোনা হয়।",
      t1tag: "ফিশিং যাচাই", t1h: "এই লিংক কি নিরাপদ?",
      t1p: "সন্দেহজনক লিংক বসান, প্রতারণার উদাহরণ দেখুন, অথবা QR কোডের ছবি যাচাই করুন। ভুয়া ব্র্যান্ড, নকল বানান, ছোট লিংক, অ্যাপ ডাউনলোডসহ নানা কৌশল খোঁজা হয়।",
      urlPh: "যেমন bkash-bonus-free.example/claim", check: "লিংক যাচাই →",
      examples: "প্রতারণার উদাহরণ দেখুন:", ex1: "ভুয়া bKash বোনাস", ex2: "ভুয়া স্কলারশিপ", ex3: "ছোট করা লিংক", ex4: "আসল bKash",
      qr: "এই QR আসল, নাকি জালিয়াতি?", qrNote: "ক্যামেরা খুলে QR-এর দিকে ধরুন, অথবা QR-এর ছবি আপলোড করুন। খোলা, লগইন বা পেমেন্টের আগেই আমরা দেখিয়ে যাচাই করবো এটি কোথায় নিয়ে যাচ্ছে। QR দেখতে আসল হলেও ভেতরে ভুয়া সাইট থাকতে পারে, তাই আগে ফলাফল দেখুন।",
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
      qrChoose: "🖼️ QR-এর ছবি আপলোড করুন", qrSelected: "বেছে নেওয়া হয়েছে: ", qrReading: "QR ছবি পড়া হচ্ছে…", qrNone: "ওই ছবিতে QR কোড পাওয়া যায়নি।", qrUnsupported: "এই ব্রাউজার QR ছবি পড়তে পারে না। Android-এ Chrome ব্যবহার করুন।",
      qrCamera: "📸 ক্যামেরা খুলে QR স্ক্যান করুন", qrCameraClose: "✕ ক্যামেরা বন্ধ করুন",
      qrCameraStarting: "ক্যামেরা খুলছে… অনুমতি চাইলে Allow করুন।",
      qrCameraScanning: "ক্যামেরা চালু আছে — QR-এর ওপর স্থির করে ধরুন। কিছু খোলার আগেই আমরা যাচাই করবো এটি কোথায় নিয়ে যাচ্ছে।",
      qrCameraDenied: "ক্যামেরার অনুমতি দেওয়া হয়নি। ব্রাউজার/অ্যাপের settings থেকে camera allow করুন, অথবা QR ছবি বেছে নিন।",
      qrCameraNoCamera: "এই ডিভাইসে ব্যবহারযোগ্য ক্যামেরা পাওয়া যায়নি। QR ছবি বেছে নিন।",
      qrCameraUnsupported: "এই ব্রাউজারে সরাসরি ক্যামেরা দিয়ে QR স্ক্যান সমর্থিত নয়। Android-এ Chrome ব্যবহার করুন, অথবা QR ছবি বেছে নিন।",
      qrCameraFound: "QR পাওয়া গেছে — এটি আসলে কোথায় নিয়ে যাচ্ছে যাচাই হচ্ছে…",
      qrSafe: "✅ QR-এর গন্তব্য আসল মনে হচ্ছে — ঝুঁকি {n}/100। তবু পেমেন্টের আগে নাম ও টাকার পরিমাণ মিলিয়ে নিন।",
      qrWarn: "⚠️ সাবধান: এই QR আসল নাও হতে পারে — ঝুঁকি {n}/100। খোলা বা পেমেন্টের আগে পাঠানো ব্যক্তি/দোকান যাচাই করুন।",
      qrBad: "🚨 সম্ভবত নকল/জালিয়াতি QR — ঝুঁকি {n}/100। এটি খুলবেন না, লগইন করবেন না, পেমেন্টও করবেন না।",
      qrOpenSettings: "⚙️ অ্যাপ settings খুলে camera allow করুন",
      notifyBtn: "🔔 আপডেট নোটিফিকেশন চালু করুন", notifyOn: "🔔 আপডেট নোটিফিকেশন চালু আছে ✓", notifyDenied: "নোটিফিকেশন বন্ধ আছে — অ্যাপ/ব্রাউজার settings থেকে allow করুন।", notifyUpdateApp: "আগে LinkShield APK update করুন, তারপর এই button আবার চাপুন।",
      qrText: "⚠️ এই QR-এ ওয়েবসাইটের লিংক নেই, তাই এখান থেকে মালিক আসল কি না প্রমাণ করা যায় না। উপরে ডিকোড করা লেখা পড়ুন এবং পেমেন্টের আগে অফিসিয়াল অ্যাপে দোকানের নাম, অ্যাকাউন্ট ও টাকার পরিমাণ মিলিয়ে নিন।",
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
      chatPrivacy: "\uD83D\uDD12 আপনার লেখা আপনার ডিভাইসেই থাকে \u2014 developer এই কথোপকথন দেখতে পারে না। নিচে sharing চালু করলেই কেবল developer বেনামি প্রশ্নের ধরন দেখতে পাবে, আপনার লেখা বা লিংক কখনো নয়।",
      chatShareNote: "Shield Assistant উন্নত করতে সাহায্য করুন: শুধু আপনার প্রশ্নের বেনামি ধরন (যেমন \u201cQR\u201d, \u201cগণিত\u201d) শেয়ার হবে \u2014 আপনার লেখা, লিংক বা নাম কখনো নয়। আপনি চালু না করলে বন্ধই থাকবে।", chatShareOn: "চালু \u2713", chatShareOff: "বন্ধ",
      chipLink: "লিংক যাচাই", chipOtp: "OTP নিরাপত্তা", chipBkash: "ভুয়া bKash?",
      chipPw: "শক্তিশালী পাসওয়ার্ড", chipQr: "QR নিরাপত্তা", chipMath: "🧮 গণিত কুইজ", chipJoke: "😄 কৌতুক বলো",
      statsTag: "সবার মোট ব্যবহার · প্রকাশ্য", statsH: "আপনার মতো মানুষের ব্যবহার",
      statsP: "সবাই একই তিনটি মোট সংখ্যা দেখেন। নাম, অ্যাকাউন্ট, ডিভাইস আইডি বা ফিঙ্গারপ্রিন্ট পাঠানো হয় না — শুধু +১ গোনা হয়। \u201Cব্যবহারকারী\u201D মানে প্রথমবারের ব্রাউজার/ডিভাইস, তাই সংখ্যাটি আনুমানিক।",
      statsUsers: "মোট ব্যবহারকারী (আনুমানিক)", statsOpens: "মোট খোলা হয়েছে", statsHours: "মোট ব্যবহারের সময়",
      statsLoading: "মোট সংখ্যা লোড হচ্ছে\u2026", statsOffline: "মোট সংখ্যার জন্য ইন্টারনেট লাগবে — টুল অফলাইনেও চলবে।",
      }
  };

  Object.assign(I18N, EXTRA_I18N);
  // English is the default for new visitors (browser language is not
  // auto-detected); a saved choice on this device wins.
  const savedLang = store.get("linkshield-lang", "en");
  let lang = LANGS[savedLang] ? savedLang : "en";
  let lastCheck = null; // {input, result}
  let lastMsg = null, lastBulk = null;
  const t = k => (I18N[lang][k] || I18N.en[k] || k);

  function applyLang() {
    document.documentElement.lang = lang;
    // Layout/serial order never flips: page stays LTR for every language.
    // Arabic text itself reads right-to-left via the text-rtl body class.
    document.documentElement.dir = "ltr";
    document.body.classList.toggle("text-rtl", LANGS[lang].dir === "rtl");
    document.body.dataset.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    if ($("nameNote")) $("nameNote").textContent = ({
      en: "He feels more comfortable talking online than face to face. It is better not to message him. Kindly follow him on Facebook, or \u2b50 star one of your favourite projects on GitHub in his profile.",
      bn: "তিনি সামনাসামনি কথা বলার চেয়ে অনলাইনে কথা বলতে বেশি স্বাচ্ছন্দ্যবোধ করেন। সবচেয়ে ভালো হয় তাকে মেসেজ না দেওয়া। দয়া করে তার Facebook ফলো করুন, অথবা GitHub-এ তার প্রোফাইলে নিজের পছন্দের কোনো একটি প্রজেক্টে \u2b50 Star দিন।",
      hi: "वह आमने-सामने बात करने से ज़्यादा ऑनलाइन बात करने में सहज महसूस करते हैं। उन्हें संदेश न भेजना ही बेहतर है। कृपया उन्हें Facebook पर फ़ॉलो करें, या GitHub पर उनकी प्रोफ़ाइल में अपने पसंदीदा किसी प्रोजेक्ट को \u2b50 Star दें।",
      ar: "يشعر براحة أكبر في التحدث عبر الإنترنت مقارنة بالحديث وجهًا لوجه. من الأفضل عدم مراسلته. تفضّل بمتابعته على Facebook، أو ضع \u2b50 نجمة لأحد مشاريعك المفضلة في ملفه على GitHub.",
      zh: "他在线聊天比面对面交谈更自在。最好不要给他发消息。请在 Facebook 上关注他，或在他的 GitHub 主页为你喜欢的一个项目点 \u2b50 Star。",
      ja: "対面で話すより、オンラインで話す方が気楽に感じています。メッセージを送らない方がよいでしょう。Facebook でフォローするか、GitHub のプロフィールでお気に入りのプロジェクトに \u2b50 Star を付けてください。",
      ru: "Ему комфортнее общаться онлайн, чем лично. Лучше не писать ему сообщения. Подпишитесь на него в Facebook или поставьте \u2b50 звезду одному из ваших любимых проектов в его профиле на GitHub.",
      fr: "Il se sent plus à l'aise pour discuter en ligne qu'en face à face. Il vaut mieux ne pas lui envoyer de message. Suivez-le gentiment sur Facebook, ou mettez une \u2b50 étoile à l'un de vos projets préférés sur son profil GitHub."
    }[lang] || "");
    document.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    $("langSelect").value = lang;
    $("pwToggle").textContent = $("pwInput").type === "password" ? t("show") : t("hide");
    if (lastCheck) renderResult(lastCheck.input, lastCheck.result);
    if (lastMsg) renderMsg();
    if (lastBulk) renderBulk();
    $("themeBtn").textContent = document.body.classList.contains("light") ? t("themeDark") : t("theme");
    renderHistory();
    renderChatStatic();
    if (typeof renderInstallBtn === "function") renderInstallBtn();
    if (typeof renderUpdateUI === "function") renderUpdateUI();
    if (typeof renderNotifyBtn === "function") renderNotifyBtn();
    if (typeof renderStats === "function") renderStats();
  }
  $("langSelect").onchange = () => { lang = LANGS[$("langSelect").value] ? $("langSelect").value : "en"; store.set("linkshield-lang", lang); applyLang(); };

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
  // Update-notification opt-in: native permission sheet in the APK,
  // Notification API in the browser/PWA. One alert per new version.
  function renderNotifyBtn() {
    const btn = $("notifyBtn"); if (!btn) return;
    const bridge = window.LinkShieldAndroid;
    const on = bridge && bridge.hasNotificationPermission
      ? bridge.hasNotificationPermission()
      : ("Notification" in window && Notification.permission === "granted");
    btn.textContent = on ? t("notifyOn") : t("notifyBtn");
    btn.disabled = !!on;
    btn.hidden = !!on; // already on: nothing left to enable, hide it
  }
  window.__linkshieldNotificationPermission = (granted, canAskAgain) => {
    renderNotifyBtn();
    if (!granted) setUpdateStatus("notifyDenied");
  };
  if ($("notifyBtn")) $("notifyBtn").onclick = async () => {
    const bridge = window.LinkShieldAndroid;
    if (bridge && bridge.requestNotificationPermission) {
      bridge.requestNotificationPermission();
      setTimeout(renderNotifyBtn, 1500);
      setTimeout(renderNotifyBtn, 4000);
      return;
    }
    if (/LinkShieldBD-Android/.test(navigator.userAgent || "")) {
      // Old APK without the native bridge: the web button alone cannot
      // grant Android notification permission.
      setUpdateStatus("notifyUpdateApp");
      window.open(APK_URL, "_blank");
      return;
    }
    if ("Notification" in window) {
      const result = await Notification.requestPermission();
      if (result !== "granted") setUpdateStatus("notifyDenied");
      renderNotifyBtn();
    }
  };
  renderNotifyBtn();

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
    const cls = r.score >= 60 ? "bad" : r.score >= 30 ? "warn" : "good";
    $("urlResult").innerHTML =
      `<p class="verdict ${cls}"><b>${esc(localizeLevel(r.level, lang, r.levelBn))}</b> - ${esc(t("risk"))} ${r.score}/100</p>` +
      `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.score}" aria-label="${esc(t("risk"))}">` +
      `<div class="riskfill ${cls}" style="width:${r.score}%"></div></div>` +
      "<ul>" + localizeReasons(r, lang).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>" + (r.anatomy ? `<p class="anatomy" dir="ltr">${esc(r.defanged)}<br>${esc(r.anatomy.scheme)} · ${esc(r.anatomy.host)} · ${esc(r.anatomy.path)} · ${esc(reportWord("confidence",lang,"Confidence","আত্মবিশ্বাস"))}: ${esc(r.confidence)}</p>` : "");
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
    $("urlResult").scrollIntoView({ behavior: "smooth", block: "nearest" }); // verdict right under the button, in view
    store.set("linkshield-history",
      addHistory(store.get("linkshield-history", []),
        { url: input, score: r.score, at: Date.now() }, 20));
    renderHistory();
    return r;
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
  $("shareAppBtnFooter").onclick = e => shareApp(e.currentTarget);
  if ($("footerNameBtn")) $("footerNameBtn").onclick = () => {
    const row = $("socialRow"); row.hidden = !row.hidden;
    $("footerNameBtn").setAttribute("aria-expanded", String(!row.hidden));
  };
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
    const cls = score >= 60 ? "bad" : score >= 30 ? "warn" : "good";
    return `<p class="verdict ${cls}"><b>${esc(localizeLevel(level, lang, levelBn))}</b> - ${esc(t("risk"))} ${score}/100</p>` +
      `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${score}">` +
      `<div class="riskfill ${cls}" style="width:${score}%"></div></div>` +
      "<ul>" + localizeReasons({reasons, reasonsBn}, lang).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>";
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
    else if (e.altKey && e.key.toLowerCase() === "l") { e.preventDefault(); lang = LANG_ORDER[(LANG_ORDER.indexOf(lang) + 1) % LANG_ORDER.length]; store.set("linkshield-lang", lang); applyLang(); }
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && document.activeElement === $("msgInput")) runMsg();
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && document.activeElement === $("bulkInput")) $("bulkBtn").click();
  });

  // QR check: native BarcodeDetector when available, bundled jsQR
  // fallback otherwise (Android WebView often lacks BarcodeDetector).
  // Nothing is uploaded either way.
  // Image upload/paste AND direct camera scan share the same checker.
  let qrPreviewUrl = "";
  function showQrPreview(file) {
    const prev = $("qrPreview");
    if (!prev || !file) return;
    prev.hidden = false;
    prev.style.display = "block";
    prev.alt = file.name || "QR image";
    prev.onerror = () => { // object URL blocked in some WebViews: data URL fallback
      const r = new FileReader();
      r.onload = () => { prev.src = r.result; prev.hidden = false; prev.style.display = "block"; };
      r.onerror = () => { prev.hidden = true; };
      r.readAsDataURL(file);
    };
    try {
      if (qrPreviewUrl) URL.revokeObjectURL(qrPreviewUrl);
      qrPreviewUrl = URL.createObjectURL(file);
      prev.src = qrPreviewUrl;
    } catch (e) { prev.onerror(); }
  }
  function finishQr(value) {
    const decoded = String(value || "").trim();
    $("urlInput").value = decoded;
    const looksLikeLink = /^(https?:\/\/|www\.)/i.test(decoded) ||
      /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|\?|#|$)/i.test(decoded) ||
      /^(javascript|data|intent|file|mailto|tel|sms):/i.test(decoded);
    if (!looksLikeLink) {
      $("urlResult").innerHTML = "";
      $("reportRow").hidden = true;
      $("qrResult").textContent = t("qrText");
    } else {
      const r = runCheck();
      const key = !r || r.score >= 60 ? "qrBad" : r.score >= 30 ? "qrWarn" : "qrSafe";
      $("qrResult").textContent = t(key).replace("{n}", r ? r.score : 100);
    }
    $("checker").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const qrCanvas = document.createElement("canvas");
  function decodeQrWithJsQr(source, width, height) {
    if (typeof window.jsQR !== "function" || !width || !height) return "";
    const scale = Math.min(1, 1280 / Math.max(width, height));
    qrCanvas.width = Math.max(1, Math.round(width * scale));
    qrCanvas.height = Math.max(1, Math.round(height * scale));
    const ctx = qrCanvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, qrCanvas.width, qrCanvas.height);
    const image = ctx.getImageData(0, 0, qrCanvas.width, qrCanvas.height);
    const found = window.jsQR(image.data, image.width, image.height,
      { inversionAttempts: "attemptBoth" });
    return found && found.data ? found.data : "";
  }
  async function checkQrImage(file) {
    // Immediate feedback FIRST: filename + preview + status are shown
    // before any decoding, so a non-QR image still visibly registers
    // and then gets an honest "no QR code found" message.
    $("qrFileName").textContent = t("qrSelected") + (file.name || "image");
    showQrPreview(file);
    $("qrResult").textContent = t("qrReading");
    try {
      let value = "";
      const bmp = await createImageBitmap(file);
      try {
        if ("BarcodeDetector" in window) {
          const codes = await new BarcodeDetector({ formats: ["qr_code"] }).detect(bmp);
          if (codes.length && codes[0].rawValue) value = codes[0].rawValue;
        }
        if (!value) value = decodeQrWithJsQr(bmp, bmp.width, bmp.height);
      } finally { if (bmp.close) bmp.close(); }
      if (!value) { $("qrResult").textContent = t("qrNone"); return; }
      finishQr(value);
    } catch (e) { $("qrResult").textContent = t("qrNone"); }
  }
  // Upload is a native <label for="qrInput">, so the gallery/file picker
  // opens on tap even if scripts are stale. Keyboard: Enter/Space too.
  $("qrChooseBtn").addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("qrInput").click(); }
  });

  // Direct camera scan: permission is asked only after this tap.
  // Video stays on-device; tracks are stopped on find/close/hide.
  let qrStream = null, qrScanTimer = null, qrDetector = null;
  function stopQrCamera(statusKey) {
    if (qrScanTimer) { clearTimeout(qrScanTimer); qrScanTimer = null; }
    if (qrStream) { qrStream.getTracks().forEach(tr => tr.stop()); qrStream = null; }
    const v = $("qrVideo");
    if (v) { v.pause(); v.srcObject = null; v.hidden = true; }
    $("qrCameraClose").hidden = true;
    $("qrCameraBtn").disabled = false;
    if ($("qrSettingsBtn")) $("qrSettingsBtn").hidden = true;
    if (statusKey) $("qrResult").textContent = t(statusKey);
  }
  async function scanQrFrame() {
    if (!qrStream) return;
    try {
      let value = "";
      const video = $("qrVideo");
      if (qrDetector) {
        const codes = await qrDetector.detect(video);
        if (codes.length && codes[0].rawValue) value = codes[0].rawValue;
      }
      if (!value && video.videoWidth)
        value = decodeQrWithJsQr(video, video.videoWidth, video.videoHeight);
      if (value) {
        stopQrCamera("qrCameraFound");
        $("qrFileName").textContent = "";
        finishQr(value);
        return;
      }
    } catch (e) { /* frame not ready yet — keep scanning */ }
    if (qrStream) qrScanTimer = setTimeout(scanQrFrame, 250);
  }
  async function startQrCamera() {
    if (/LinkShieldBD-Android/.test(navigator.userAgent || "") &&
        !(window.LinkShieldAndroid && window.LinkShieldAndroid.requestCameraPermission)) {
      $("qrResult").textContent = t("notifyUpdateApp");
      window.open(APK_URL, "_blank");
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $("qrResult").textContent = t("qrCameraUnsupported"); return;
    }
    $("qrCameraBtn").disabled = true;
    if ($("qrSettingsBtn")) $("qrSettingsBtn").hidden = true;
    $("qrResult").textContent = t("qrCameraStarting");
    // Android APK: bring Android's own bottom permission sheet up first.
    // Only if the user permanently blocked it do we show the settings button.
    const bridge = window.LinkShieldAndroid;
    if (bridge && bridge.requestCameraPermission &&
        !(bridge.hasCameraPermission && bridge.hasCameraPermission())) {
      const permission = await new Promise(resolve => {
        let done = false;
        window.__linkshieldCameraPermission = (granted, canAskAgain) => {
          if (!done) { done = true; resolve({ granted, canAskAgain }); }
        };
        try { bridge.requestCameraPermission(); }
        catch (e) { if (!done) { done = true; resolve({ granted: false, canAskAgain: true }); } }
        setTimeout(() => { if (!done) { done = true; resolve({ granted: false, canAskAgain: true }); } }, 120000);
      });
      if (!permission.granted) {
        $("qrCameraBtn").disabled = false;
        $("qrResult").textContent = t("qrCameraDenied");
        if (!permission.canAskAgain && $("qrSettingsBtn"))
          $("qrSettingsBtn").hidden = false;
        return;
      }
    }
    try {
      qrStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } }, audio: false
      });
    } catch (e) {
      $("qrCameraBtn").disabled = false;
      const name = e && e.name;
      if ((name === "NotAllowedError" || name === "SecurityError") &&
          window.LinkShieldAndroid && $("qrSettingsBtn"))
        $("qrSettingsBtn").hidden = false;
      $("qrResult").textContent = t(
        name === "NotAllowedError" || name === "SecurityError" ? "qrCameraDenied" :
        name === "NotFoundError" || name === "OverconstrainedError" ||
        name === "NotReadableError" ? "qrCameraNoCamera" : "qrCameraUnsupported");
      return;
    }
    try {
      qrDetector = "BarcodeDetector" in window
        ? new BarcodeDetector({ formats: ["qr_code"] }) : null;
      const v = $("qrVideo");
      v.srcObject = qrStream;
      v.hidden = false;
      $("qrCameraClose").hidden = false;
      qrStream.getVideoTracks().forEach(tr =>
        tr.addEventListener("ended", () => stopQrCamera("qrCameraNoCamera")));
      await v.play();
      $("qrResult").textContent = t("qrCameraScanning");
      scanQrFrame();
    } catch (e) { stopQrCamera("qrCameraUnsupported"); }
  }
  $("qrCameraBtn").addEventListener("click", startQrCamera);
  if ($("qrSettingsBtn")) $("qrSettingsBtn").addEventListener("click", () => {
    if (window.LinkShieldAndroid && window.LinkShieldAndroid.openAppSettings)
      window.LinkShieldAndroid.openAppSettings();
  });
  $("qrCameraClose").addEventListener("click", () => stopQrCamera(""));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopQrCamera(""); });
  window.addEventListener("pagehide", () => stopQrCamera(""));
  $("qrInput").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = ""; // allow choosing the same file again
    if (f) checkQrImage(f);
  });
  document.addEventListener("paste", e => {
    const f = [...(e.clipboardData || {}).files || []].find(x => x.type.startsWith("image/"));
    if (f) checkQrImage(f);
  });

  $("pwInput").oninput = () => {
    const r = checkPassword($("pwInput").value);
    $("pwBar").style.width = r.score + "%";
    $("pwBar").parentElement.setAttribute("aria-valuenow", r.score);
    $("pwResult").innerHTML = $("pwInput").value
      ? `<b>${esc(localizeLevel(r.level, lang, r.levelBn))}</b> - ${r.score}/100 · ${esc(t("entropy").replace("{n}", r.entropy))}` +
        "<ul>" + localizeTips(r, lang).map(x => `<li>${esc(x)}</li>`).join("") + "</ul>"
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
    ["chipQr", "QR code safety"],
    ["chipMath", "random-maths"],
    ["chipJoke", "Tell me a joke"]
  ];
  function renderChatStatic() {
    $("chatFab").setAttribute("aria-label", t("chatOpen"));
    $("chatClose").setAttribute("aria-label", t("chatClose"));
    $("chatChips").innerHTML = CHAT_CHIPS.map((c, i) =>
      `<button type="button" class="chat-chip${(c[0]==="chipMath"||c[0]==="chipJoke")?" chat-chip-fun":""}" data-chip="${i}">${esc(t(c[0]))}</button>`).join("");
    if (typeof renderChatShare === "function") renderChatShare();
    $("chatChips").querySelectorAll(".chat-chip").forEach(b => {
      b.onclick = () => {
        let q = CHAT_CHIPS[Number(b.dataset.chip)][1];
        if (q === "random-maths") q = lang === "bn" ? "আমি গণিত সমস্যা সমাধান করতে চাই" : "I want to solve a maths problem";
        sendChat(q);
      };
    });
  }
  let chatShare = store.get("linkshield-chat-share", false) === true;
  function renderChatShare() {
    const b = $("chatShareBtn"); if (!b) return;
    if ($("chatShareRow")) $("chatShareRow").style.display = chatShare ? "none" : ""; // once on, the option goes away
    b.textContent = chatShare ? t("chatShareOn") : t("chatShareOff");
    b.setAttribute("aria-pressed", String(chatShare));
  }
  if ($("chatShareBtn")) $("chatShareBtn").onclick = () => {
    chatShare = !chatShare;
    store.set("linkshield-chat-share", chatShare);
    renderChatShare();
  };
  function countChatCategory(msg) {
    if (!chatShare || !/^https?:$/.test(location.protocol)) return;
    try { fetch(statsUrl("hit", "chat-" + chatCategory(msg)), { mode: "no-cors" }).catch(() => {}); } catch (e) {}
  }
  function addChatMsg(text, who) {
    const div = document.createElement("div");
    div.className = "chat-msg " + who;
    div.innerHTML = esc(text)
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#ffd166;text-decoration:underline;word-break:break-all">$1</a>')
      .replace(/\n/g, "<br>");
    $("chatMsgs").appendChild(div);
    $("chatMsgs").scrollTop = $("chatMsgs").scrollHeight;
    return div;
  }
  let quiz = null; // {answer, points, expr}
  function quizScore() { try { return Number(localStorage.getItem("ls-quiz-score")) || 0; } catch (e) { return 0; } }
  function newQuizQuestion() {
    const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const hard = Math.random() < 1/3; // about 1 hard question in every 3
    let expr;
    if (!hard) {
      const ops = ["+", "-", "×", "÷"], op = ops[ri(0, 3)];
      let a = ri(3, 95), c = ri(2, 32);
      if (op === "÷") a = c * ri(2, 14);
      if (op === "-" && c > a) { const tmp = a; a = c; c = tmp; }
      expr = a + " " + op + " " + c;
    } else {
      const kind = ri(0, 3), e = ri(2, 9);
      if (kind === 0) expr = (ri(11, 99) / 10).toFixed(1) + " × " + ri(3, 25);
      else if (kind === 1) expr = ri(5, 90) + "% of " + ri(2, 40) * 10;
      else if (kind === 2) expr = "(" + ri(12, 89) + " + " + ri(7, 60) + ") × " + ri(3, 12) + " - " + (e * ri(2, 12)) + " ÷ " + e;
      else expr = ri(15, 99) + " × " + ri(6, 19) + " + " + (e * ri(3, 15)) + " ÷ " + e + " - " + ri(5, 60);
    }
    quiz = { answer: (evalMath(expr) || {}).value, points: hard ? 1 : 0.5, expr };
    const bn = lang === "bn";
    return (hard ? (bn ? "🔥 কঠিন প্রশ্ন (১ পয়েন্ট): " : "🔥 Hard one (1 point): ")
                 : (bn ? "🧮 সহজ প্রশ্ন (০.৫ পয়েন্ট): " : "🧮 Easy one (0.5 point): "))
      + expr + " = ?" + (bn ? "\nউত্তরটা শুধু সংখ্যায় লিখুন।" : "\nType just the number.");
  }
  function quizHandle(msg) {
    const bn = lang === "bn";
    const low = msg.toLowerCase();
    if (/maths? (quiz|problem|test)|solve.*maths|গণিত|অঙ্ক/.test(low) && !/\d/.test(msg)) {
      if (quiz) {
        const prev = quiz; quiz = null;
        return (bn ? "😄 পারেন না ভালো কথা, বলবেন তো যে আমি পারি না! আগেরটার উত্তর ছিল: " : "😄 Could not do it? Just say so! The previous answer was: ")
          + prev.expr + " = " + prev.answer + "\n" + newQuizQuestion();
      }
      return newQuizQuestion();
    }
    if (quiz && /^-?[\d০-৯]+(\.\d+)?$/.test(msg.replace(/,/g, ""))) {
      const given = Number(msg.replace(/,/g, "").replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d)));
      const done = quiz; quiz = null;
      if (Math.abs(given - done.answer) < 0.01) {
        const total = quizScore() + done.points;
        try { localStorage.setItem("ls-quiz-score", String(total)); } catch (e) {}
        return (bn ? "✅ ঠিক! +" : "✅ Correct! +") + done.points + (bn ? " পয়েন্ট। মোট স্কোর: " : " points. Total score: ") + total
          + "\n" + newQuizQuestion();
      }
      const teaseBn = ["😄 ছি! এত সোজা জিনিস পারলেন না?", "😄 আরে! এটা তো পানির মতো সোজা ছিল!", "😄 হায় হায়! ক্যালকুলেটরও হাসতেছে!", "😄 ছি ছি! স্ক্যামারও এই হিসাব পারে!"];
      const teaseEn = ["😄 Oh no! Such an easy one and you missed it?", "😄 That was as easy as water!", "😄 Even the calculator is laughing!", "😄 Even a scammer can do this maths!"];
      const tease = (bn ? teaseBn : teaseEn)[Math.floor(Math.random() * 4)];
      return (bn ? "❌ হলো না। সঠিক উত্তর: " : "❌ Not quite. Correct answer: ") + done.expr + " = " + done.answer
        + "\n" + tease
        + (bn ? "\nআরেকটা দিচ্ছি:\n" : "\nHere is another:\n") + newQuizQuestion();
    }
    if (/^(stop|quit|বন্ধ|থামো)/.test(low) && quiz) { quiz = null; return bn ? "কুইজ বন্ধ। মোট স্কোর: " + quizScore() : "Quiz stopped. Total score: " + quizScore(); }
    return null;
  }
  function sendChat(text) {
    const msg = String(text || "").trim();
    if (!msg) return;
    addChatMsg(msg, "me");
    countChatCategory(msg);
    $("chatInput").value = "";
    const typing = addChatMsg("…", "bot typing");
    setTimeout(() => {
      typing.remove();
      addChatMsg(quizHandle(msg) || chatReply(msg, lang), "bot");
    }, 350);
  }
  function toggleChat(open) {
    const panel = $("chatPanel");
    panel.hidden = !open;
    document.body.classList.toggle("chat-open", open); // stop background scrolling behind the panel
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
      ? n.toLocaleString(LANGS[lang].locale) : "—";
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
    extractUrls, analyzeMessage, checkBulk, buildBulkReport, buildMessageReport, chatReply, evalMath, chatCategory,
    statsUrl, shouldCountStats, formatUsageHours, STATS_NS, STATS_KEYS,
    SITE_URL, buildSharePayload, defangUrl, urlAnatomy, confidenceFor,
    LANGS, LANG_ORDER, EXTRA_I18N, localizeLevel, localizeReason, localizeReasons, localizeTips };
}
Object.assign(EXTRA_I18N.hi,{qrOpenSettings:"⚙️ ऐप सेटिंग खोलकर कैमरा Allow करें"});
Object.assign(EXTRA_I18N.ar,{qrOpenSettings:"⚙️ افتح إعدادات التطبيق واسمح بالكاميرا"});
Object.assign(EXTRA_I18N.zh,{qrOpenSettings:"⚙️ 打开应用设置并允许相机"});
Object.assign(EXTRA_I18N.ja,{qrOpenSettings:"⚙️ アプリ設定を開いてカメラを許可"});
Object.assign(EXTRA_I18N.ru,{qrOpenSettings:"⚙️ Открыть настройки приложения и разрешить камеру"});
Object.assign(EXTRA_I18N.fr,{qrOpenSettings:"⚙️ Ouvrir les réglages de l’app et autoriser la caméra"});
Object.assign(EXTRA_I18N.hi,{notifyBtn:"🔔 अपडेट नोटिफिकेशन चालू करें",notifyOn:"🔔 अपडेट नोटिफिकेशन चालू हैं ✓",notifyDenied:"नोटिफिकेशन बंद हैं — ऐप/ब्राउज़र सेटिंग में Allow करें।"});
Object.assign(EXTRA_I18N.ar,{notifyBtn:"🔔 فعّل إشعارات التحديث",notifyOn:"🔔 إشعارات التحديث مفعّلة ✓",notifyDenied:"الإشعارات محظورة — اسمح بها من إعدادات التطبيق/المتصفح."});
Object.assign(EXTRA_I18N.zh,{notifyBtn:"🔔 开启更新通知",notifyOn:"🔔 更新通知已开启 ✓",notifyDenied:"通知已被阻止 — 请在应用/浏览器设置中允许。"});
Object.assign(EXTRA_I18N.ja,{notifyBtn:"🔔 更新通知をオンにする",notifyOn:"🔔 更新通知はオンです ✓",notifyDenied:"通知がブロックされています — アプリ/ブラウザ設定で許可してください。"});
Object.assign(EXTRA_I18N.ru,{notifyBtn:"🔔 Включить уведомления об обновлениях",notifyOn:"🔔 Уведомления об обновлениях включены ✓",notifyDenied:"Уведомления заблокированы — разрешите их в настройках приложения/браузера."});
Object.assign(EXTRA_I18N.fr,{notifyBtn:"🔔 Activer les notifications de mise à jour",notifyOn:"🔔 Notifications de mise à jour activées ✓",notifyDenied:"Notifications bloquées — autorisez-les dans les réglages de l’app/du navigateur."});
Object.assign(EXTRA_I18N.hi,{notifyUpdateApp:"पहले LinkShield APK अपडेट करें, फिर यह बटन फिर दबाएँ।"});
Object.assign(EXTRA_I18N.ar,{notifyUpdateApp:"حدّث تطبيق LinkShield أولًا، ثم اضغط هذا الزر مجددًا."});
Object.assign(EXTRA_I18N.zh,{notifyUpdateApp:"请先更新 LinkShield APK，然后再次点击此按钮。"});
Object.assign(EXTRA_I18N.ja,{notifyUpdateApp:"まずLinkShield APKを更新してから、このボタンをもう一度押してください。"});
Object.assign(EXTRA_I18N.ru,{notifyUpdateApp:"Сначала обновите APK LinkShield, затем нажмите эту кнопку снова."});
Object.assign(EXTRA_I18N.fr,{notifyUpdateApp:"Mettez d’abord à jour l’APK LinkShield, puis appuyez à nouveau sur ce bouton."});
