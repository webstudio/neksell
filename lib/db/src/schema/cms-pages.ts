import { pgTable, serial, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const cmsPagesTable = pgTable("cms_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  content: text("content"),
  metaTitle: text("meta_title"),
  metaUrl: text("meta_url"),
  metaDescription: text("meta_description"),
  location: text("location").notNull().default("none"),
  isPublished: boolean("is_published").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CmsPage = typeof cmsPagesTable.$inferSelect;
