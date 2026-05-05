import { pgTable, serial, text, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const merchTable = pgTable("merch", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: doublePrecision("price").notNull(),
  imageUrl: text("image_url"),
  buyUrl: text("buy_url"),
  isAvailable: boolean("is_available").notNull().default(true),
  category: text("category"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMerchSchema = createInsertSchema(merchTable).omit({ id: true, createdAt: true });
export type InsertMerch = z.infer<typeof insertMerchSchema>;
export type Merch = typeof merchTable.$inferSelect;
