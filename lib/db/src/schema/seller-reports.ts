import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { sellersTable } from "./sellers";
import { usersTable } from "./users";

export const sellerReportsTable = pgTable("seller_reports", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").notNull().references(() => sellersTable.id),
  reportedByUserId: integer("reported_by_user_id").references(() => usersTable.id),
  reason: text("reason").notNull(),
  details: text("details"),
  status: text("status").notNull().default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SellerReport = typeof sellerReportsTable.$inferSelect;
