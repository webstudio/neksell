import { pgTable, serial, text, real, boolean } from "drizzle-orm/pg-core";

export const countriesTable = pgTable("countries", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  currency: text("currency").notNull(),
  currencySymbol: text("currency_symbol").notNull(),
  language: text("language").notNull(),
  languageCode: text("language_code").notNull(),
  taxRate: real("tax_rate").notNull().default(0),
  shippingBaseRate: real("shipping_base_rate").notNull().default(5),
  commissionRate: real("commission_rate").notNull().default(5),
  isEnabled: boolean("is_enabled").notNull().default(true),
  flagEmoji: text("flag_emoji"),
});

export type Country = typeof countriesTable.$inferSelect;
