import { Router } from "express";

const SHOPIFY_STORE_DOMAIN = "sammytweedy.myshopify.com";
const SHOPIFY_API_VERSION = "2024-01";

const router = Router();

router.post("/shopify/graphql", async (req, res) => {
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  if (!token) {
    res.status(500).json({ error: "Shopify not configured" });
    return;
  }

  try {
    const response = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token": token,
        },
        body: JSON.stringify(req.body),
      }
    );

    const data = await response.json() as unknown;
    res.status(response.status).json(data);
  } catch (err) {
    req.log.error({ err }, "Shopify proxy error");
    res.status(500).json({ error: "Failed to reach Shopify" });
  }
});

export default router;
