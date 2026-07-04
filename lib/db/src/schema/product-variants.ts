import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { productsTable } from "./products";

export const productVariantsTable = pgTable("product_variants", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull().references(() => productsTable.id),
  attributeName: text("attribute_name").notNull(),
  attributeValue: text("attribute_value").notNull(),
  sku: text("sku"),
  priceModifier: real("price_modifier").notNull().default(0),
  stock: integer("stock").notNull().default(0),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ProductVariant = typeof productVariantsTable.$inferSelect;
