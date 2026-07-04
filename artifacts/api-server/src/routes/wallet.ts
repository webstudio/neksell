import { Router } from "express";
import { db, walletsTable, walletTransactionsTable, usersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;

function mapWallet(w: typeof walletsTable.$inferSelect) {
  return {
    id: w.id, user_id: w.userId,
    available_balance: w.availableBalance, pending_balance: w.pendingBalance,
    total_withdrawn: w.totalWithdrawn, total_earned: w.totalEarned,
    currency: w.currency, updated_at: w.updatedAt,
  };
}

function mapTxn(t: typeof walletTransactionsTable.$inferSelect) {
  return {
    id: t.id, wallet_id: t.walletId, type: t.type, amount: t.amount,
    currency: t.currency, description: t.description, status: t.status,
    reference_id: t.referenceId, created_at: t.createdAt,
  };
}

async function getOrCreateWallet(userId: number) {
  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({ userId }).returning();
  }
  return wallet;
}

/* ─── SELLER / USER ────────────────────────────────────── */

router.get("/wallet", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const wallet = await getOrCreateWallet(req.user!.id);
  res.json(mapWallet(wallet));
});

router.get("/wallet/transactions", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const wallet = await getOrCreateWallet(req.user!.id);
  const { type, limit = "50", offset = "0" } = req.query as Record<string, string>;
  let q = db.select().from(walletTransactionsTable)
    .where(eq(walletTransactionsTable.walletId, wallet.id))
    .$dynamic();
  if (type) q = q.where(eq(walletTransactionsTable.type, type));
  const txns = await q
    .orderBy(desc(walletTransactionsTable.createdAt))
    .limit(Number(limit))
    .offset(Number(offset));
  res.json(txns.map(mapTxn));
});

/* Request a withdrawal */
router.post("/wallet/withdraw", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { amount, method, account_details } = req.body as { amount: number; method?: string; account_details?: string };
  if (!amount || amount <= 0) { res.status(400).json({ error: "Valid amount required" }); return; }

  const wallet = await getOrCreateWallet(req.user!.id);
  if (wallet.availableBalance < amount) {
    res.status(400).json({ error: "Insufficient available balance" });
    return;
  }

  // Deduct from available, add to pending withdrawal
  await db.update(walletsTable).set({
    availableBalance: sql`${walletsTable.availableBalance} - ${amount}`,
    pendingBalance: sql`${walletsTable.pendingBalance} + ${amount}`,
    updatedAt: new Date(),
  }).where(eq(walletsTable.id, wallet.id));

  const [txn] = await db.insert(walletTransactionsTable).values({
    walletId: wallet.id,
    type: "withdrawal",
    amount: -amount,
    currency: wallet.currency,
    description: `Withdrawal via ${method ?? "bank transfer"}${account_details ? `: ${account_details}` : ""}`,
    status: "pending",
  }).returning();

  res.status(201).json(mapTxn(txn));
});

/* ─── ADMIN ─────────────────────────────────────────────── */

/* All wallets summary */
router.get("/admin/wallets", ...admin, async (_req, res): Promise<void> => {
  const rows = await db
    .select({ wallet: walletsTable, user: { id: usersTable.id, name: usersTable.name, email: usersTable.email } })
    .from(walletsTable)
    .leftJoin(usersTable, eq(walletsTable.userId, usersTable.id))
    .orderBy(desc(walletsTable.totalEarned));
  res.json({ wallets: rows.map(({ wallet, user }) => ({ ...mapWallet(wallet), user_name: user?.name, user_email: user?.email })) });
});

/* All transactions (platform-wide) */
router.get("/admin/wallet/transactions", ...admin, async (req, res): Promise<void> => {
  const { type, status } = req.query as Record<string, string>;
  let q = db.select({
    txn: walletTransactionsTable,
    user: { id: usersTable.id, name: usersTable.name, email: usersTable.email },
  }).from(walletTransactionsTable)
    .leftJoin(walletsTable, eq(walletTransactionsTable.walletId, walletsTable.id))
    .leftJoin(usersTable, eq(walletsTable.userId, usersTable.id))
    .$dynamic();
  if (type) q = q.where(eq(walletTransactionsTable.type, type));
  if (status) q = q.where(eq(walletTransactionsTable.status, status));
  const rows = await q.orderBy(desc(walletTransactionsTable.createdAt)).limit(200);
  res.json({ transactions: rows.map(({ txn, user }) => ({ ...mapTxn(txn), user_name: user?.name, user_email: user?.email })) });
});

/* Admin credit/debit a user wallet */
router.post("/admin/wallet/adjust", ...admin, async (req: AuthRequest, res): Promise<void> => {
  const { user_id, amount, type, description } = req.body as { user_id: number; amount: number; type: string; description?: string };
  if (!user_id || amount === undefined || !type) {
    res.status(400).json({ error: "user_id, amount, type required" });
    return;
  }

  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user_id));
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({ userId: user_id }).returning();
  }

  const isCredit = amount > 0;
  await db.update(walletsTable).set({
    availableBalance: sql`${walletsTable.availableBalance} + ${amount}`,
    totalEarned: isCredit ? sql`${walletsTable.totalEarned} + ${amount}` : walletsTable.totalEarned,
    updatedAt: new Date(),
  }).where(eq(walletsTable.id, wallet.id));

  const [txn] = await db.insert(walletTransactionsTable).values({
    walletId: wallet.id,
    type,
    amount,
    currency: wallet.currency,
    description: description ?? (isCredit ? "Admin credit" : "Admin deduction"),
    status: "completed",
    referenceId: `admin_${req.user!.id}`,
  }).returning();

  res.status(201).json(mapTxn(txn));
});

/* Approve/complete a withdrawal */
router.patch("/admin/wallet/transactions/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { status } = req.body as { status: string };

  const [txn] = await db.select().from(walletTransactionsTable).where(eq(walletTransactionsTable.id, id));
  if (!txn) { res.status(404).json({ error: "Not found" }); return; }

  const [updated] = await db.update(walletTransactionsTable)
    .set({ status })
    .where(eq(walletTransactionsTable.id, id))
    .returning();

  // If completing a withdrawal: finalise amounts
  if (status === "completed" && txn.type === "withdrawal") {
    const absAmount = Math.abs(txn.amount);
    await db.update(walletsTable).set({
      pendingBalance: sql`GREATEST(${walletsTable.pendingBalance} - ${absAmount}, 0)`,
      totalWithdrawn: sql`${walletsTable.totalWithdrawn} + ${absAmount}`,
      updatedAt: new Date(),
    }).where(eq(walletsTable.id, txn.walletId));
  }
  // If rejecting a withdrawal: refund to available
  if (status === "rejected" && txn.type === "withdrawal") {
    const absAmount = Math.abs(txn.amount);
    await db.update(walletsTable).set({
      availableBalance: sql`${walletsTable.availableBalance} + ${absAmount}`,
      pendingBalance: sql`GREATEST(${walletsTable.pendingBalance} - ${absAmount}, 0)`,
      updatedAt: new Date(),
    }).where(eq(walletsTable.id, txn.walletId));
  }

  res.json(mapTxn(updated));
});

export default router;
