import { pgTable, serial, text, numeric, timestamp } from "drizzle-orm/pg-core";

export const donationsTable = pgTable("donations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  message: text("message"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Donation = typeof donationsTable.$inferSelect;
