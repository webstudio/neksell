import { pgTable, serial, integer, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { ordersTable } from "./orders";
import { usersTable } from "./users";
import { sellersTable } from "./sellers";

export const returnsTable = pgTable("returns", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => ordersTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  sellerId: integer("seller_id").references(() => sellersTable.id),
  orderNumber: text("order_number").notNull(),
  reason: text("reason").notNull(), // defective | damaged | wrong_item | not_as_described | other
  description: text("description").notNull(),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("pending"), // pending | approved | rejected | refunded
  refundAmount: real("refund_amount"),
  refundMethod: text("refund_method"), // wallet | original_payment
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Return = typeof returnsTable.$inferSelect;
