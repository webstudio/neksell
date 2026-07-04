import { pgTable, text, numeric, timestamp } from "drizzle-orm/pg-core";

export const exchangeRatesTable = pgTable("exchange_rates", {
  currencyCode: text("currency_code").primaryKey(),
  unitsPerUsd: numeric("units_per_usd", { precision: 18, scale: 6 }).notNull().default("1"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ExchangeRate = typeof exchangeRatesTable.$inferSelect;
