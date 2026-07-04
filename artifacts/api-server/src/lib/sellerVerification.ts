import { db, usersTable, sellersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * Recomputes sellersTable.verified for the seller belonging to the given user,
 * based on email verification, phone verification, and document review status.
 * No-op if the user has no seller profile.
 */
export async function recomputeSellerVerification(userId: number): Promise<void> {
  const [row] = await db
    .select({ user: usersTable, seller: sellersTable })
    .from(usersTable)
    .leftJoin(sellersTable, eq(sellersTable.userId, usersTable.id))
    .where(eq(usersTable.id, userId));

  if (!row?.seller) return;

  const verified =
    Boolean(row.user.emailVerified) &&
    Boolean(row.user.phoneVerified) &&
    row.seller.documentsStatus === "approved";

  if (row.seller.verified !== verified) {
    await db.update(sellersTable).set({ verified }).where(eq(sellersTable.id, row.seller.id));
  }
}
