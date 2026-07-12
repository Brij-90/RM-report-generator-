const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Proxies the frontend's AI requests to Anthropic, adding the API key
// server-side so it's never exposed in the browser.
app.post("/api/generate", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({
      type: "error",
      error: { message: "Server is missing ANTHROPIC_API_KEY. Set it in your hosting provider's environment variables." }
    });
  }

  try {
    const { messages, max_tokens, model } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ type: "error", error: { message: "Request body must include a non-empty 'messages' array." } });
    }

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: model || ANTHROPIC_MODEL,
        max_tokens: max_tokens || 1000,
        messages
      })
    });

    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    console.error("Proxy error calling Anthropic:", err);
    res.status(502).json({ type: "error", error: { message: "Could not reach the AI service: " + err.message } });
  }
});

app.get("/healthz", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`RM Document Generator running on port ${PORT}`);
});
