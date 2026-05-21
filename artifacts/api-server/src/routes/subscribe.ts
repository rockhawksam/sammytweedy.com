import { Router } from "express";

const router = Router();

router.post("/subscribe", async (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Valid email required" });
    return;
  }
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    req.log.error("BREVO_API_KEY not set");
    res.status(500).json({ error: "Server misconfigured" });
    return;
  }
  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        email,
        updateEnabled: true,
      }),
    });
    if (response.status === 201 || response.status === 204) {
      res.json({ ok: true });
      return;
    }
    const body = await response.json().catch(() => ({}));
    if (response.status === 400 && (body as { code?: string }).code === "duplicate_parameter") {
      res.json({ ok: true });
      return;
    }
    req.log.error({ status: response.status, body }, "Brevo API error");
    res.status(502).json({ error: "Subscription failed" });
  } catch (err) {
    req.log.error({ err }, "Brevo fetch failed");
    res.status(500).json({ error: "Subscription failed" });
  }
});

export default router;
