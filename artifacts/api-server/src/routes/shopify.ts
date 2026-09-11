import { Router } from "express";
import { shopifyStorefrontRequest } from "../lib/shopifyStorefrontClient";

const router = Router();

router.post("/shopify/graphql", async (req, res) => {
  try {
    const { query, variables } = req.body as {
      query?: string;
      variables?: Record<string, unknown>;
    };
    if (!query) {
      res.status(400).json({ error: "A Shopify GraphQL query is required" });
      return;
    }

    const result = await shopifyStorefrontRequest(
      query,
      variables,
    );
    res.status(result.status).json(result.body);
  } catch (err) {
    req.log.error({ err }, "Shopify proxy error");
    res.status(500).json({ error: "Failed to reach Shopify" });
  }
});

export default router;
