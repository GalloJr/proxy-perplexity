import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" })); // ou 20mb, 50mb, etc.

app.get("/status", (req, res) => {
  res.send("<h1>Perplexity Proxy</h1><p>Status: <strong>working</strong></p>");
});

// Rota compatível com OpenAI
app.post("/chat/completions", async (req, res) => {
  try {
    const apiRes = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    });

    const data = await apiRes.text();
    res.status(apiRes.status).type(apiRes.headers.get("content-type") || "application/json").send(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Proxy error" });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Perplexity proxy running on http://localhost:${port}`);
});
