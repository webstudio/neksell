import { pgTable, serial, integer, text, real, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const sellersTable = pgTable("sellers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  businessName: text("business_name").notNull(),
  businessDescription: text("business_description"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  countryCode: text("country_code"),
  status: text("status").notNull().default("pending"),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  totalSales: integer("total_sales").notNull().default(0),
  totalProducts: integer("total_products").notNull().default(0),
  verified: boolean("verified").notNull().default(false),
  membershipPlan: text("membership_plan"),
  stripeCustomerId: text("stripe_customer_id"),
  businessType: text("business_type"),
  taxId: text("tax_id"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  isFeatured: boolean("is_featured").notNull().default(false),
  affiliateCommissionRate: real("affiliate_commission_rate").notNull().default(10),
  affiliateEnabled: boolean("affiliate_enabled").notNull().default(true),
  documents: jsonb("documents").notNull().default([]),
  documentsStatus: text("documents_status").notNull().default("not_submitted"),
  documentsRejectionReason: text("documents_rejection_reason"),
  documentsSubmittedAt: timestamp("documents_submitted_at", { withTimezone: true }),
  documentsReviewedAt: timestamp("documents_reviewed_at", { withTimezone: true }),
});

export type SellerDocument = {
  url: string;
  filename: string;
  type: string;
  uploaded_at: string;
};

export const insertSellerSchema = createInsertSchema(sellersTable).omit({ id: true, createdAt: true, joinedAt: true });
export type InsertSeller = z.infer<typeof insertSellerSchema>;
export type Seller = typeof sellersTable.$inferSelect;
