import { Router } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router = Router();
const connectors = new ReplitConnectors();

const DEFAULT_BREVO_LIST_ID = 2;

router.post("/subscribe", async (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: "Valid email required" });
    return;
  }

  const parsedListId = process.env.BREVO_LIST_ID
    ? Number.parseInt(process.env.BREVO_LIST_ID, 10)
    : DEFAULT_BREVO_LIST_ID;
  const listId =
    Number.isInteger(parsedListId) && parsedListId > 0
      ? parsedListId
      : DEFAULT_BREVO_LIST_ID;

  const payload = {
    email,
    updateEnabled: true,
    listIds: [listId],
  };

  try {
    const apiKey = process.env.BREVO_API_KEY;
    const response = apiKey
      ? await fetch("https://api.brevo.com/v3/contacts", {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
            "api-key": apiKey,
          },
          body: JSON.stringify(payload),
        })
      : await connectors.proxy("brevo", "/contacts", {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
          },
          body: JSON.stringify(payload),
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
