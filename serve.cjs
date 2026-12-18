// Serves this folder on 127.0.0.1:8082 and gives Neo Suhani's voice (Sarvam AI).
// Each line is made once and kept in voice/, so replays cost nothing and the
// published site plays the same files. The key lives in ../app/.env.local,
// which is never copied to the published site.
//   node serve.cjs
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const ROOT = __dirname;
const PORT = 8082;
const KEY_FILE = path.join(ROOT, "..", "app", ".env.local");
const SPEAKER = "suhani";
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".m4a": "audio/mp4", ".wav": "audio/wav", ".pdf": "application/pdf", ".py": "text/plain",
  ".md": "text/plain", ".txt": "text/plain",
};

function sarvamKey() {
  try {
    const line = fs.readFileSync(KEY_FILE, "utf8").split("\n").find((l) => l.startsWith("SARVAM_API_KEY="));
    return line ? line.slice("SARVAM_API_KEY=".length).trim() : "";
  } catch {
    return "";
  }
}

// Same name the browser works out for the published site: sha256("voice|text"), first 16 hex.
const fileFor = (voice, text) =>
  path.join(ROOT, "voice", crypto.createHash("sha256").update(`${voice}|${text}`).digest("hex").slice(0, 16) + ".m4a");

async function speak(text, keep) {
  const saved = fileFor(SPEAKER, text);
  if (fs.existsSync(saved)) return { body: fs.readFileSync(saved), type: "audio/mp4" };
  const key = sarvamKey();
  if (!key) throw new Error("Add SARVAM_API_KEY to app/.env.local.");
  const r = await fetch("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: { "api-subscription-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, language_code: "en-IN", model: "bulbul:v3", speaker: SPEAKER }),
  });
  if (!r.ok) throw new Error(`Sarvam said ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const wav = Buffer.from((await r.json()).audios[0], "base64");
  if (keep) {
    // m4a is about a tenth of the wav; afconvert ships with macOS.
    const tmp = saved.replace(/\.m4a$/, ".wav");
    fs.writeFileSync(tmp, wav);
    try {
      execFileSync("afconvert", ["-f", "m4af", "-d", "aac", tmp, saved]);
    } catch {
      fs.rmSync(saved, { force: true });
    }
    fs.rmSync(tmp, { force: true });
  }
  return { body: wav, type: "audio/wav" };
}

function readBody(req) {
  return new Promise((ok, no) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => ok(raw));
    req.on("error", no);
  });
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === "/api/voice/status") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ ready: Boolean(sarvamKey()), listens: false }));
    }
    if (url.pathname === "/api/voice" && req.method === "POST") {
      try {
        const { text, keep } = JSON.parse(await readBody(req));
        const { body, type } = await speak(String(text || "").trim(), keep !== false);
        res.writeHead(200, { "Content-Type": type });
        return res.end(body);
      } catch (e) {
        res.writeHead(502, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: e.message }));
      }
    }
    const file = path.join(ROOT, decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname));
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`Setup on http://localhost:${PORT}`));
