import { pgTable, serial, text, real, boolean, timestamp } from "drizzle-orm/pg-core";

export const taxRatesTable = pgTable("tax_rates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  rate: real("rate").notNull().default(0),
  region: text("region"),
  isActive: boolean("is_active").notNull().default(true),
  appliesToShipping: boolean("applies_to_shipping").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type TaxRate = typeof taxRatesTable.$inferSelect;
