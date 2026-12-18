// Neo's voice on the hosted site (Vercel): makes a line Suhani hasn't recorded yet, such as a visitor's own name.
// Recorded lines are plain files in voice/ and never reach this. The key is the SARVAM_API_KEY setting in Vercel.
// Only this site may ask (same-origin), only as Suhani, and only for short lines.
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "Not allowed." });
  const text = String((req.body && req.body.text) || "").trim();
  if (!text || text.length > 400) return res.status(400).json({ error: "A line of up to 400 characters." });
  const key = process.env.SARVAM_API_KEY;
  if (!key) return res.status(503).json({ error: "This site has no voice key yet." });
  const r = await fetch("https://api.sarvam.ai/text-to-speech", {
    method: "POST",
    headers: { "api-subscription-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, language_code: "en-IN", model: "bulbul:v3", speaker: "suhani" }),
  });
  if (!r.ok) return res.status(502).json({ error: `Sarvam said ${r.status}.` });
  const audio = Buffer.from((await r.json()).audios[0], "base64");
  res.setHeader("Content-Type", "audio/wav");
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).send(audio);
};
