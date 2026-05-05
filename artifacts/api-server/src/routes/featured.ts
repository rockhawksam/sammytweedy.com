import { Router } from "express";
import { db, tourDatesTable, releasesTable, merchTable, printsTable } from "@workspace/db";
import { desc, asc, gte, eq } from "drizzle-orm";

const router = Router();

router.get("/featured", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const [latestRelease] = await db
      .select()
      .from(releasesTable)
      .orderBy(desc(releasesTable.releaseDate))
      .limit(1);

    const upcomingShows = await db
      .select()
      .from(tourDatesTable)
      .where(gte(tourDatesTable.date, today))
      .orderBy(asc(tourDatesTable.date))
      .limit(3);

    const featuredMerch = await db
      .select()
      .from(merchTable)
      .where(eq(merchTable.isAvailable, true))
      .orderBy(asc(merchTable.createdAt))
      .limit(3);

    const featuredPrints = await db
      .select()
      .from(printsTable)
      .where(eq(printsTable.isAvailable, true))
      .orderBy(asc(printsTable.createdAt))
      .limit(3);

    const toTourDate = (d: typeof tourDatesTable.$inferSelect) => ({
      id: d.id,
      date: d.date,
      venue: d.venue,
      city: d.city,
      ticketUrl: d.ticketUrl ?? null,
      isSoldOut: d.isSoldOut,
      createdAt: d.createdAt.toISOString(),
    });

    const toMerch = (m: typeof merchTable.$inferSelect) => ({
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

    const toPrint = (p: typeof printsTable.$inferSelect) => ({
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

    res.json({
      latestRelease: latestRelease
        ? {
            id: latestRelease.id,
            title: latestRelease.title,
            type: latestRelease.type,
            releaseDate: latestRelease.releaseDate,
            description: latestRelease.description ?? null,
            coverImageUrl: latestRelease.coverImageUrl ?? null,
            spotifyUrl: latestRelease.spotifyUrl ?? null,
            appleMusicUrl: latestRelease.appleMusicUrl ?? null,
            bandcampUrl: latestRelease.bandcampUrl ?? null,
            createdAt: latestRelease.createdAt.toISOString(),
          }
        : null,
      upcomingShows: upcomingShows.map(toTourDate),
      featuredMerch: featuredMerch.map(toMerch),
      featuredPrints: featuredPrints.map(toPrint),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get featured");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
