import { pgTable, serial, text, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const printsTable = pgTable("prints", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: doublePrecision("price").notNull(),
  imageUrl: text("image_url"),
  buyUrl: text("buy_url"),
  isAvailable: boolean("is_available").notNull().default(true),
  sizeOptions: text("size_options"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPrintSchema = createInsertSchema(printsTable).omit({ id: true, createdAt: true });
export type InsertPrint = z.infer<typeof insertPrintSchema>;
export type Print = typeof printsTable.$inferSelect;
