import { Router } from "express";
import { db, pluginsTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";
import { CreatePluginBody, UpdatePluginBody, UpdatePluginParams, DeletePluginParams } from "@workspace/api-zod";

const router = Router();

const toJson = (p: typeof pluginsTable.$inferSelect) => ({
  id: p.id,
  name: p.name,
  description: p.description ?? null,
  price: p.price ?? null,
  demoUrl: p.demoUrl ?? null,
  buyUrl: p.buyUrl ?? null,
  imageUrl: p.imageUrl ?? null,
  isAvailable: p.isAvailable,
  createdAt: p.createdAt.toISOString(),
});

router.get("/plugins", async (req, res) => {
  try {
    const items = await db.select().from(pluginsTable).orderBy(asc(pluginsTable.createdAt));
    res.json(items.map(toJson));
  } catch (err) {
    req.log.error({ err }, "Failed to list plugins");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/plugins", async (req, res) => {
  const parsed = CreatePluginBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
  try {
    const [created] = await db.insert(pluginsTable).values(parsed.data).returning();
    res.status(201).json(toJson(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create plugin");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/plugins/:id", async (req, res) => {
  const params = UpdatePluginParams.safeParse(req.params);
  const body = UpdatePluginBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid request" }); return; }
  try {
    const [updated] = await db.update(pluginsTable).set(body.data).where(eq(pluginsTable.id, params.data.id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(toJson(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update plugin");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/plugins/:id", async (req, res) => {
  const params = DeletePluginParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(pluginsTable).where(eq(pluginsTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete plugin");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
