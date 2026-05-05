import { Router } from "express";
import { db, merchTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { CreateMerchItemBody, UpdateMerchItemBody, UpdateMerchItemParams, DeleteMerchItemParams } from "@workspace/api-zod";

const router = Router();

const toJson = (m: typeof merchTable.$inferSelect) => ({
  id: m.id,
  name: m.name,
  description: m.description ?? null,
  price: m.price,
  imageUrl: m.imageUrl ?? null,
  buyUrl: m.buyUrl ?? null,
  isAvailable: m.isAvailable,
  category: m.category ?? null,
  createdAt: m.createdAt.toISOString(),
});

router.get("/merch", async (req, res) => {
  try {
    const items = await db.select().from(merchTable).orderBy(asc(merchTable.createdAt));
    res.json(items.map(toJson));
  } catch (err) {
    req.log.error({ err }, "Failed to list merch");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/merch", async (req, res) => {
  const parsed = CreateMerchItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
  try {
    const [created] = await db.insert(merchTable).values(parsed.data).returning();
    res.status(201).json(toJson(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create merch item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/merch/:id", async (req, res) => {
  const params = UpdateMerchItemParams.safeParse(req.params);
  const body = UpdateMerchItemBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid request" }); return; }
  try {
    const [updated] = await db.update(merchTable).set(body.data).where(eq(merchTable.id, params.data.id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(toJson(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update merch item");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/merch/:id", async (req, res) => {
  const params = DeleteMerchItemParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(merchTable).where(eq(merchTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete merch item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
