import { pgTable, serial, integer, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number"),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  sellerId: integer("seller_id"),
  status: text("status").notNull().default("pending"),
  items: jsonb("items").notNull().default([]),
  subtotal: real("subtotal").notNull().default(0),
  discount: real("discount").notNull().default(0),
  shipping: real("shipping").notNull().default(0),
  tax: real("tax").notNull().default(0),
  total: real("total").notNull().default(0),
  currency: text("currency").notNull().default("USD"),
  shippingAddress: jsonb("shipping_address").notNull().default({}),
  trackingNumber: text("tracking_number"),
  couponCode: text("coupon_code"),
  paymentMethod: text("payment_method"),
  paymentId: text("payment_id"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  notes: text("notes"),
  shippingMethodId: integer("shipping_method_id"),
  shippingMethodName: text("shipping_method_name"),
  shippingCarrier: text("shipping_carrier"),
  affiliateCode: text("affiliate_code"),
  affiliateLinkId: integer("affiliate_link_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
