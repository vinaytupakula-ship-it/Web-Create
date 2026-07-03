import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const galleryItemsTable = pgTable("gallery_items", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type GalleryItem = typeof galleryItemsTable.$inferSelect;
