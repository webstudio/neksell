import { pgTable, serial, text, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const blogPostsTable = pgTable("blog_posts", {
  id:             serial("id").primaryKey(),
  slug:           text("slug").notNull().unique(),
  title:          text("title").notNull(),
  excerpt:        text("excerpt"),
  content:        text("content"),
  coverImage:     text("cover_image"),
  authorId:       integer("author_id").references(() => usersTable.id),
  status:         text("status").notNull().default("draft"),
  seoTitle:       text("seo_title"),
  seoDescription: text("seo_description"),
  seoKeywords:    text("seo_keywords"),
  translations:   jsonb("translations").notNull().default({}),
  publishedAt:    timestamp("published_at", { withTimezone: true }),
  createdAt:      timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:      timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type BlogPost = typeof blogPostsTable.$inferSelect;
