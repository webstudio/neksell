import { pgTable, serial, text, real, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const membershipPlansTable = pgTable("membership_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("USD"),
  interval: text("interval").notNull().default("monthly"),
  features: text("features"),
  isActive: boolean("is_active").notNull().default(true),
  trialDays: integer("trial_days").notNull().default(0),
  maxProducts: integer("max_products"),
  commissionRate: real("commission_rate"),
  badge: text("badge"),
  stripePriceId: text("stripe_price_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MembershipPlan = typeof membershipPlansTable.$inferSelect;
