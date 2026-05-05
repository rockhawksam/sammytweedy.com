import { Router } from "express";
import { db, tourDatesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { CreateTourDateBody, UpdateTourDateBody, UpdateTourDateParams, DeleteTourDateParams } from "@workspace/api-zod";

const router = Router();

router.get("/tour-dates", async (req, res) => {
  try {
    const dates = await db.select().from(tourDatesTable).orderBy(desc(tourDatesTable.date));
    res.json(dates.map((d) => ({
      id: d.id,
      date: d.date,
      venue: d.venue,
      city: d.city,
      ticketUrl: d.ticketUrl ?? null,
      isSoldOut: d.isSoldOut,
      createdAt: d.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list tour dates");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/tour-dates", async (req, res) => {
  const parsed = CreateTourDateBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  try {
    const [created] = await db.insert(tourDatesTable).values(parsed.data).returning();
    res.status(201).json({
      id: created.id,
      date: created.date,
      venue: created.venue,
      city: created.city,
      ticketUrl: created.ticketUrl ?? null,
      isSoldOut: created.isSoldOut,
      createdAt: created.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create tour date");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/tour-dates/:id", async (req, res) => {
  const params = UpdateTourDateParams.safeParse(req.params);
  const body = UpdateTourDateBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [updated] = await db.update(tourDatesTable).set(body.data).where(eq(tourDatesTable.id, params.data.id)).returning();
    if (!updated) { res.status(404).json({ error: "Not found" }); return; }
    res.json({
      id: updated.id,
      date: updated.date,
      venue: updated.venue,
      city: updated.city,
      ticketUrl: updated.ticketUrl ?? null,
      isSoldOut: updated.isSoldOut,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update tour date");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/tour-dates/:id", async (req, res) => {
  const params = DeleteTourDateParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(tourDatesTable).where(eq(tourDatesTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete tour date");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
