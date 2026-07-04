import { db, usersTable, sellersTable, b2bVendorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * Recomputes b2bVendorsTable.verified for the B2B vendor belonging to the given user,
 * based on the user's (seller) email/phone verification and B2B document review status.
 * No-op if the user has no seller or B2B vendor profile.
 */
export async function recomputeB2bVerification(userId: number): Promise<void> {
  const [row] = await db
    .select({ user: usersTable, seller: sellersTable, vendor: b2bVendorsTable })
    .from(usersTable)
    .leftJoin(sellersTable, eq(sellersTable.userId, usersTable.id))
    .leftJoin(b2bVendorsTable, eq(b2bVendorsTable.sellerId, sellersTable.id))
    .where(eq(usersTable.id, userId));

  if (!row?.vendor) return;

  const verified =
    Boolean(row.user.emailVerified) &&
    Boolean(row.user.phoneVerified) &&
    row.vendor.documentsStatus === "approved";

  if (row.vendor.verified !== verified) {
    await db.update(b2bVendorsTable).set({ verified, updatedAt: new Date() }).where(eq(b2bVendorsTable.id, row.vendor.id));
  }
}
