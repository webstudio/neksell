import { pgTable, serial, integer, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { sellersTable } from "./sellers";

export const b2bVendorsTable = pgTable("b2b_vendors", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id").notNull().references(() => sellersTable.id).unique(),
  companyName: text("company_name").notNull(),
  companyDescription: text("company_description"),
  logoUrl: text("logo_url"),
  bannerUrl: text("banner_url"),
  industry: text("industry"),
  countryCode: text("country_code"),
  status: text("status").notNull().default("pending"),
  verified: boolean("verified").notNull().default(false),
  documents: jsonb("documents").notNull().default([]),
  documentsStatus: text("documents_status").notNull().default("not_submitted"),
  documentsRejectionReason: text("documents_rejection_reason"),
  documentsSubmittedAt: timestamp("documents_submitted_at", { withTimezone: true }),
  documentsReviewedAt: timestamp("documents_reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type B2bVendorDocument = {
  url: string;
  filename: string;
  type: string;
  uploaded_at: string;
};

export const insertB2bVendorSchema = createInsertSchema(b2bVendorsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertB2bVendor = z.infer<typeof insertB2bVendorSchema>;
export type B2bVendor = typeof b2bVendorsTable.$inferSelect;
