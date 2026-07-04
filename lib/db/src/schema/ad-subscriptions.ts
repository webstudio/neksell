import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const adSubscriptionsTable = pgTable("ad_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  packageId: integer("package_id").notNull(),
  packageName: text("package_name").notNull(),
  startDate: timestamp("start_date", { withTimezone: true }).notNull().defaultNow(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("active"),
  maxAds: integer("max_ads").notNull().default(1),
  adsUsed: integer("ads_used").notNull().default(0),
  amountPaid: real("amount_paid").notNull().default(0),
  paymentMethod: text("payment_method"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AdSubscription = typeof adSubscriptionsTable.$inferSelect;
