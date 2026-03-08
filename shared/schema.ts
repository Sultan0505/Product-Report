import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  article: text("article").notNull(),
  color: text("color").notNull(),
  quantity: integer("quantity").notNull().default(0),
});

export const insertInventorySchema = createInsertSchema(inventory).omit({ id: true });

export type InventoryItem = typeof inventory.$inferSelect;
export type InsertInventoryItem = z.infer<typeof insertInventorySchema>;
export type UpdateInventoryItem = Partial<InsertInventoryItem>;
