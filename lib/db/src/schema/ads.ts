import { pgTable, serial, integer, text, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const adPackagesTable = pgTable("ad_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: real("price").notNull(),
  durationDays: integer("duration_days").notNull().default(30),
  maxAds: integer("max_ads").notNull().default(1),
  adTypes: text("ad_types").array().notNull().default([]),
  placements: text("placements").array().notNull().default([]),
  impressionsLimit: integer("impressions_limit"),
  features: text("features").array().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adCampaignsTable = pgTable("ad_campaigns", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  packageId: integer("package_id").notNull(),
  subscriptionId: integer("subscription_id"),
  name: text("name").notNull(),
  type: text("type").notNull(),
  title: text("title"),
  description: text("description"),
  imageUrl: text("image_url"),
  targetUrl: text("target_url"),
  googleAdCode: text("google_ad_code"),
  placement: text("placement").notNull(),
  status: text("status").notNull().default("pending"),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  startDate: timestamp("start_date", { withTimezone: true }),
  endDate: timestamp("end_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adEventsTable = pgTable("ad_events", {
  id: serial("id").primaryKey(),
  campaignId: integer("campaign_id").notNull(),
  eventType: text("event_type").notNull(),
  country: text("country"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AdPackage = typeof adPackagesTable.$inferSelect;
export type AdCampaign = typeof adCampaignsTable.$inferSelect;
export type AdEvent = typeof adEventsTable.$inferSelect;
