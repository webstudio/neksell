import { pgTable, serial, integer, text, real, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { productsTable } from "./products";
import { sellersTable } from "./sellers";

export const affiliatesTable = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id).unique(),
  status: text("status").notNull().default("active"),
  commissionRate: real("commission_rate").notNull().default(5),
  referralCode: text("referral_code").notNull().unique(),
  websiteUrl: text("website_url"),
  promotionMethod: text("promotion_method"),
  socialMediaLinks: text("social_media_links").array().notNull().default([]),
  totalEarned: real("total_earned").notNull().default(0),
  pendingBalance: real("pending_balance").notNull().default(0),
  availableBalance: real("available_balance").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const affiliateLinksTable = pgTable("affiliate_links", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").notNull().references(() => affiliatesTable.id),
  code: text("code").notNull().unique(),
  productId: integer("product_id").references(() => productsTable.id),
  sellerId: integer("seller_id").references(() => sellersTable.id),
  commissionRate: real("commission_rate"),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  conversions: integer("conversions").notNull().default(0),
  earned: real("earned").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const affiliateEarningsTable = pgTable("affiliate_earnings", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").notNull().references(() => affiliatesTable.id),
  orderId: integer("order_id").notNull(),
  linkId: integer("link_id"),
  productId: integer("product_id"),
  sellerId: integer("seller_id"),
  commissionRate: real("commission_rate"),
  amount: real("amount").notNull(),
  status: text("status").notNull().default("pending"),
  settledAt: timestamp("settled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const affiliateBannersTable = pgTable("affiliate_banners", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").notNull().references(() => affiliatesTable.id),
  linkId: integer("link_id").notNull().references(() => affiliateLinksTable.id),
  productId: integer("product_id").references(() => productsTable.id),
  size: text("size").notNull().default("300x250"),
  headline: text("headline"),
  ctaText: text("cta_text").notNull().default("Shop Now"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Affiliate = typeof affiliatesTable.$inferSelect;
export type AffiliateLink = typeof affiliateLinksTable.$inferSelect;
export type AffiliateEarning = typeof affiliateEarningsTable.$inferSelect;
export type AffiliateBanner = typeof affiliateBannersTable.$inferSelect;
