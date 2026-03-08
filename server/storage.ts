import { db } from "./db";
import { inventory, type InventoryItem, type InsertInventoryItem } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getInventory(): Promise<InventoryItem[]>;
  getInventoryItem(id: number): Promise<InventoryItem | undefined>;
  getInventoryByArticle(article: string): Promise<InventoryItem[]>;
  createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem>;
  updateInventoryItem(id: number, quantity: number): Promise<InventoryItem>;
  deleteInventoryItem(id: number): Promise<void>;
  deleteArticle(article: string): Promise<void>;
  clearInventory(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getInventory(): Promise<InventoryItem[]> {
    return await db.select().from(inventory);
  }

  async getInventoryItem(id: number): Promise<InventoryItem | undefined> {
    const [item] = await db.select().from(inventory).where(eq(inventory.id, id));
    return item;
  }

  async getInventoryByArticle(article: string): Promise<InventoryItem[]> {
    return await db.select().from(inventory).where(eq(inventory.article, article));
  }

  async createInventoryItem(item: InsertInventoryItem): Promise<InventoryItem> {
    const [existing] = await db.select().from(inventory)
      .where(and(eq(inventory.article, item.article), eq(inventory.color, item.color)));
    
    if (existing) {
      const [updated] = await db.update(inventory)
        .set({ quantity: existing.quantity + item.quantity })
        .where(eq(inventory.id, existing.id))
        .returning();
      return updated;
    }

    const [newItem] = await db.insert(inventory).values(item).returning();
    return newItem;
  }

  async updateInventoryItem(id: number, quantity: number): Promise<InventoryItem> {
    const [updated] = await db.update(inventory)
      .set({ quantity })
      .where(eq(inventory.id, id))
      .returning();
    return updated;
  }

  async deleteInventoryItem(id: number): Promise<void> {
    await db.delete(inventory).where(eq(inventory.id, id));
  }

  async deleteArticle(article: string): Promise<void> {
    await db.delete(inventory).where(eq(inventory.article, article));
  }

  async clearInventory(): Promise<void> {
    await db.delete(inventory);
  }
}

export const storage = new DatabaseStorage();
