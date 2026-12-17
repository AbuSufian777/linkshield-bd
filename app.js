// LinkShield BD - small safety toolkit for students
// Everything runs in the browser. Nothing is sent to a server.

const TRUSTED = [
  "bkash.com", "nagad.com.bd", "rocket.com.bd", "uiu.ac.bd",
  "google.com", "github.com", "facebook.com", "youtube.com",
  "gov.bd", "edu.bd", "ac.bd"
];

// words scammers love to put in a fake link
const BAIT_WORDS = [
  "free", "bonus", "prize", "winner", "gift", "offer", "cashback",
  "verify", "login", "secure", "update", "account", "bkash", "nagad",
  "rocket", "scholarship", "stipend", "job", "lottery"
];

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "cutt.ly", "rb.gy", "is.gd"];

function checkUrl(raw) {
  const reasons = [];
  let score = 0; // higher = more risky
  let url;

  try {
    url = new URL(raw.trim().startsWith("http") ? raw.trim() : "https://" + raw.trim());
  } catch (e) {
    return { ok: false, score: 100, level: "Invalid", reasons: ["This does not look like a valid link."] };
  }

  const host = url.hostname.toLowerCase();
  const full = (host + url.pathname + url.search).toLowerCase();

  if (url.protocol !== "https:") { score += 20; reasons.push("No HTTPS. The connection is not encrypted."); }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) { score += 35; reasons.push("The link uses a raw IP address instead of a domain name."); }
  if (host.includes("xn--")) { score += 30; reasons.push("Punycode domain (xn--) - often used to fake real brand names."); }
  if ((host.match(/-/g) || []).length >= 3) { score += 15; reasons.push("Many hyphens in the domain, a common fake-site trick."); }
  if (host.split(".").length >= 5) { score += 15; reasons.push("Too many subdomains. Real sites rarely need this many."); }
  if (SHORTENERS.includes(host)) { score += 25; reasons.push("Shortened link - you cannot see where it really goes."); }
  if (url.username) { score += 30; reasons.push("The link hides the real site after an @ sign."); }
  if (raw.length > 90) { score += 10; reasons.push("Very long link, which can hide the real destination."); }

  const bait = BAIT_WORDS.filter(w => full.includes(w));
  const trusted = TRUSTED.some(d => host === d || host.endsWith("." + d));

  if (bait.length && !trusted) {
    score += Math.min(30, bait.length * 10);
    reasons.push("Uses bait words (" + bait.join(", ") + ") but is not the official domain.");
  }
  // brand name inside a look-alike domain, e.g. bkash-bonus.xyz
  for (const brand of ["bkash", "nagad", "rocket", "facebook", "google"]) {
    if (host.includes(brand) && !trusted) {
      score += 35;
      reasons.push("The domain copies the name '" + brand + "' but is not the real site.");
      break;
    }
  }
  if (trusted) { score = Math.max(0, score - 40); reasons.push("This matches a known official domain."); }
  if (!reasons.length) reasons.push("No obvious red flags found. Still check the sender before you tap.");

  score = Math.min(100, score);
  const level = score >= 60 ? "High risk" : score >= 30 ? "Be careful" : "Looks okay";
  return { ok: true, host, score, level, reasons };
}

function checkPassword(pw) {
  const tips = [];
  let score = 0;
  if (!pw) return { score: 0, level: "Empty", tips: ["Type a password to check it. It never leaves your device."] };

  if (pw.length >= 8) score += 20; else tips.push("Use at least 12 characters.");
  if (pw.length >= 12) score += 20;
  if (pw.length >= 16) score += 10;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 15; else tips.push("Mix small and capital letters.");
  if (/\d/.test(pw)) score += 15; else tips.push("Add numbers.");
  if (/[^A-Za-z0-9]/.test(pw)) score += 20; else tips.push("Add a symbol like ! @ # $.");

  const weak = ["123456", "password", "qwerty", "111111", "bangladesh", "dhaka", "bkash", "student"];
  if (weak.some(w => pw.toLowerCase().includes(w))) {
    score = Math.min(score, 25);
    tips.push("Contains a very common word. Attackers try these first.");
  }
  if (/(.)\1\1/.test(pw)) { score -= 10; tips.push("Avoid repeating the same character many times."); }

  score = Math.max(0, Math.min(100, score));
  const level = score >= 80 ? "Strong" : score >= 55 ? "Okay" : score >= 30 ? "Weak" : "Very weak";
  if (!tips.length) tips.push("Good password. Use a different one for every account and turn on 2-step verification.");
  return { score, level, tips };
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
  hexDecode: s => new TextDecoder().decode(new Uint8Array(s.trim().match(/.{1,2}/g).map(h => parseInt(h, 16)))),
  urlEncode: s => encodeURIComponent(s),
  urlDecode: s => decodeURIComponent(s.trim()),
  rot13: s => s.replace(/[a-z]/gi, c => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
  })
};

function guessEncoding(s) {
  s = s.trim();
  if (/^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0 && s.length >= 6) return "Looks like hex.";
  if (/^[A-Za-z0-9+/=]+$/.test(s) && s.length % 4 === 0 && s.length >= 8) return "Looks like Base64.";
  if (s.includes("%")) return "Looks URL-encoded.";
  return "No clear pattern. Try ROT13 if it looks like shifted English.";
}

// ---- browser UI (skipped when running tests in Node) ----
if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  const show = (id, html) => { $(id).innerHTML = html; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  $("urlBtn").onclick = () => {
    const r = checkUrl($("urlInput").value);
    show("urlResult", `<b>${esc(r.level)}</b> - risk score ${r.score}/100` +
      "<ul>" + r.reasons.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>");
  };

  $("pwInput").oninput = () => {
    const r = checkPassword($("pwInput").value);
    $("pwBar").style.width = r.score + "%";
    show("pwResult", `<b>${esc(r.level)}</b> - ${r.score}/100` +
      "<ul>" + r.tips.map(x => `<li>${esc(x)}</li>`).join("") + "</ul>");
  };

  $("genBtn").onclick = () => { $("genOut").textContent = makePassword(16); };
  $("copyBtn").onclick = () => navigator.clipboard && navigator.clipboard.writeText($("genOut").textContent);

  $("codecBtn").onclick = () => {
    const mode = $("codecMode").value;
    try {
      show("codecResult", esc(codecs[mode]($("codecInput").value)));
    } catch (e) {
      show("codecResult", "Could not decode that. Check the input and try again.");
    }
    $("guess").textContent = guessEncoding($("codecInput").value);
  };
}

if (typeof module !== "undefined") {
  module.exports = { checkUrl, checkPassword, makePassword, codecs, guessEncoding };
}
