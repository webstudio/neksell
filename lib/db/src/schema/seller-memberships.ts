import { pgTable, serial, integer, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { sellersTable } from "./sellers";
import { membershipPlansTable } from "./membership-plans";

export const sellerMembershipsTable = pgTable("seller_memberships", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").notNull().references(() => sellersTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  planId: integer("plan_id").notNull().references(() => membershipPlansTable.id),
  planName: text("plan_name").notNull(),
  status: text("status").notNull().default("active"),
  startDate: timestamp("start_date", { withTimezone: true }).notNull().defaultNow(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  autoRenew: boolean("auto_renew").notNull().default(true),
  amountPaid: real("amount_paid").notNull().default(0),
  currency: text("currency").notNull().default("USD"),
  paymentMethod: text("payment_method"),
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SellerMembership = typeof sellerMembershipsTable.$inferSelect;
