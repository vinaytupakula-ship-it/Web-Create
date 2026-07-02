import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";

export const eventTimingsTable = pgTable("event_timings", {
  id: serial("id").primaryKey(),
  eventType: text("event_type").notNull(),
  label: text("label").notNull(),
  time: text("time").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type EventTiming = typeof eventTimingsTable.$inferSelect;
