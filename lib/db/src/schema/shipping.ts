import { pgTable, serial, integer, text, real, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";

export const shippingZonesTable = pgTable("shipping_zones", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  countries: jsonb("countries").notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const shippingMethodsTable = pgTable("shipping_methods", {
  id: serial("id").primaryKey(),
  zoneId: integer("zone_id").notNull().references(() => shippingZonesTable.id),
  name: text("name").notNull(),
  description: text("description"),
  carrier: text("carrier"),
  price: real("price").notNull().default(0),
  estimatedDaysMin: integer("estimated_days_min").notNull().default(1),
  estimatedDaysMax: integer("estimated_days_max").notNull().default(7),
  isFreeAbove: real("is_free_above"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ShippingZone = typeof shippingZonesTable.$inferSelect;
export type ShippingMethod = typeof shippingMethodsTable.$inferSelect;
