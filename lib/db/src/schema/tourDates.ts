import { pgTable, serial, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tourDatesTable = pgTable("tour_dates", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  venue: text("venue").notNull(),
  city: text("city").notNull(),
  ticketUrl: text("ticket_url"),
  isSoldOut: boolean("is_sold_out").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTourDateSchema = createInsertSchema(tourDatesTable).omit({ id: true, createdAt: true });
export type InsertTourDate = z.infer<typeof insertTourDateSchema>;
export type TourDate = typeof tourDatesTable.$inferSelect;
