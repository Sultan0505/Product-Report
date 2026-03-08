import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.inventory.list.path, async (req, res) => {
    const items = await storage.getInventory();
    res.json(items);
  });

  app.post(api.inventory.create.path, async (req, res) => {
    try {
      const input = api.inventory.create.input.parse(req.body);
      const item = await storage.createInventoryItem(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.inventory.update.path, async (req, res) => {
    try {
      const { quantity } = api.inventory.update.input.parse(req.body);
      const item = await storage.updateInventoryItem(Number(req.params.id), quantity);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.inventory.delete.path, async (req, res) => {
    await storage.deleteInventoryItem(Number(req.params.id));
    res.status(204).end();
  });

  app.delete(api.inventory.deleteArticle.path, async (req, res) => {
    await storage.deleteArticle(req.params.article);
    res.status(204).end();
  });

  app.post(api.inventory.clear.path, async (req, res) => {
    await storage.clearInventory();
    res.status(204).end();
  });

  app.get(api.reports.pdf.path, async (req, res) => {
    try {
      const items = await storage.getInventory();
      
      const doc = new PDFDocument({ margin: 50 });
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="inventory-report.pdf"');
      
      doc.pipe(res);
      
      // Register Cyrillic font
      const fontPath = path.join(__dirname, '..', 'fonts', 'Roboto-Regular.ttf');
      if (fs.existsSync(fontPath)) {
        doc.font(fontPath);
      }
      
      doc.fontSize(20).text('Отчет по товарам (Склад)', { align: 'center' });
      doc.moveDown();
      
      doc.fontSize(14).text(`Дата: ${new Date().toLocaleDateString('ru-RU')}`);
      doc.moveDown();
      
      // Group by article
      const grouped = items.reduce((acc, item) => {
        if (!acc[item.article]) acc[item.article] = [];
        acc[item.article].push(item);
        return acc;
      }, {} as Record<string, typeof items>);
      
      for (const [article, colors] of Object.entries(grouped)) {
        doc.fontSize(16).text(`Артикул: ${article}`, { underline: true });
        doc.moveDown(0.5);
        
        for (const item of colors) {
          const status = item.quantity <= 6 ? 'ВНИМАНИЕ: ДОЗАКАЗ' : 'ОК';
          doc.fontSize(12).text(`  - ${item.color}: ${item.quantity} шт. (${status})`);
        }
        doc.moveDown();
      }
      
      doc.end();
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  });

  // Call seed at startup
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const existingItems = await storage.getInventory();
  if (existingItems.length === 0) {
    await storage.createInventoryItem({ article: "ART-1001", color: "Черный", quantity: 15 });
    await storage.createInventoryItem({ article: "ART-1001", color: "Белый", quantity: 4 });
    await storage.createInventoryItem({ article: "ART-1002", color: "Красный", quantity: 20 });
    await storage.createInventoryItem({ article: "ART-1002", color: "Синий", quantity: 5 });
  }
}
