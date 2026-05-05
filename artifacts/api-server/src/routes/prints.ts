import { Router } from "express";
import { db, printsTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { CreatePrintBody, UpdatePrintBody, UpdatePrintParams, DeletePrintParams } from "@workspace/api-zod";

const router = Router();

const toJson = (p: typeof printsTable.$inferSelect) => ({
  id: p.id,
  name: p.name,
  description: p.description ?? null,
  price: p.price,
  imageUrl: p.imageUrl ?? null,
  buyUrl: p.buyUrl ?? null,
  isAvailable: p.isAvailable,
  sizeOptions: p.sizeOptions ?? null,
  createdAt: p.createdAt.toISOString(),
});

router.get("/prints", async (req, res) => {
  try {
    const items = await db.select().from(printsTable).orderBy(asc(printsTable.createdAt));
    res.json(items.map(toJson));
  } catch (err) {
    req.log.error({ err }, "Failed to list prints");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/prints", async (req, res) => {
  const parsed = CreatePrintBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
  try {
    const [created] = await db.insert(printsTable).values(parsed.data).returning();
    res.status(201).json(toJson(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create print");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/prints/:id", async (req, res) => {
  const params = UpdatePrintParams.safeParse(req.params);
  const body = UpdatePrintBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid request" }); return; }
  try {
    const [updated] = await db.update(printsTable).set(body.data).where(eq(printsTable.id, params.data.id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(toJson(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update print");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/prints/:id", async (req, res) => {
  const params = DeletePrintParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(printsTable).where(eq(printsTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete print");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
