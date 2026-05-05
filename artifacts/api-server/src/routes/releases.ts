import { Router } from "express";
import { db, releasesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateReleaseBody, UpdateReleaseBody, UpdateReleaseParams, DeleteReleaseParams } from "@workspace/api-zod";

const router = Router();

const toJson = (r: typeof releasesTable.$inferSelect) => ({
  id: r.id,
  title: r.title,
  type: r.type,
  releaseDate: r.releaseDate,
  description: r.description ?? null,
  coverImageUrl: r.coverImageUrl ?? null,
  spotifyUrl: r.spotifyUrl ?? null,
  appleMusicUrl: r.appleMusicUrl ?? null,
  bandcampUrl: r.bandcampUrl ?? null,
  createdAt: r.createdAt.toISOString(),
});

router.get("/releases", async (req, res) => {
  try {
    const releases = await db.select().from(releasesTable).orderBy(desc(releasesTable.releaseDate));
    res.json(releases.map(toJson));
  } catch (err) {
    req.log.error({ err }, "Failed to list releases");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/releases", async (req, res) => {
  const parsed = CreateReleaseBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request body" }); return; }
  try {
    const [created] = await db.insert(releasesTable).values(parsed.data).returning();
    res.status(201).json(toJson(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create release");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/releases/:id", async (req, res) => {
  const params = UpdateReleaseParams.safeParse(req.params);
  const body = UpdateReleaseBody.safeParse(req.body);
  if (!params.success || !body.success) { res.status(400).json({ error: "Invalid request" }); return; }
  try {
    const [updated] = await db.update(releasesTable).set(body.data).where(eq(releasesTable.id, params.data.id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json(toJson(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update release");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/releases/:id", async (req, res) => {
  const params = DeleteReleaseParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(releasesTable).where(eq(releasesTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete release");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
