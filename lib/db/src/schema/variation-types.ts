import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const variationTypesTable = pgTable("variation_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  values: text("values").array().notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VariationType = typeof variationTypesTable.$inferSelect;
