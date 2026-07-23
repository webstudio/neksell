import { Router } from "express";
import { db, returnsTable, ordersTable, usersTable, walletsTable, walletTransactionsTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const router = Router();

function mapReturn(r: typeof returnsTable.$inferSelect) {
  return {
    id: r.id,
    order_id: r.orderId,
    user_id: r.userId,
    seller_id: r.sellerId,
    order_number: r.orderNumber,
    reason: r.reason,
    description: r.description,
    images: r.images,
    status: r.status,
    refund_amount: r.refundAmount,
    refund_method: r.refundMethod,
    admin_notes: r.adminNotes,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
}

async function getOrCreateWallet(userId: number) {
  let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId));
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({ userId }).returning();
  }
  return wallet;
}

/* ─── BUYER: submit a return request ────────────────────────── */
router.post("/returns", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const userId = req.user!.id;
  const { order_id, reason, description, images } = req.body as {
    order_id?: number; reason?: string; description?: string; images?: string[];
  };

  if (!order_id || !reason || !description?.trim()) {
    res.status(400).json({ error: "order_id, reason, and description are required" });
    return;
  }

  const validReasons = ["defective", "damaged", "wrong_item", "not_as_described", "other"];
  if (!validReasons.includes(reason)) {
    res.status(400).json({ error: "Invalid reason" });
    return;
  }

  // Verify the order belongs to this buyer
  const [order] = await db.select().from(ordersTable)
    .where(and(eq(ordersTable.id, order_id), eq(ordersTable.userId, userId)));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (!["delivered"].includes(order.status ?? "")) {
    res.status(400).json({ error: "Returns can only be requested for delivered orders" });
    return;
  }

  // Check for existing open return
  const existing = await db.select({ id: returnsTable.id }).from(returnsTable)
    .where(and(eq(returnsTable.orderId, order_id), eq(returnsTable.userId, userId)));
  if (existing.length > 0) {
    res.status(409).json({ error: "A return request already exists for this order" });
    return;
  }

  const [ret] = await db.insert(returnsTable).values({
    orderId: order_id,
    userId,
    sellerId: order.sellerId ?? undefined,
    orderNumber: order.orderNumber,
    reason,
    description: description.trim(),
    images: images ?? [],
    status: "pending",
    refundAmount: order.total ?? undefined,
  }).returning();

  res.status(201).json(mapReturn(ret));
});

/* ─── BUYER: list their returns ─────────────────────────────── */
router.get("/returns/my", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const userId = req.user!.id;
  const rows = await db.select().from(returnsTable)
    .where(eq(returnsTable.userId, userId))
    .orderBy(desc(returnsTable.createdAt));
  res.json(rows.map(mapReturn));
});

/* ─── ADMIN: list all returns ───────────────────────────────── */
router.get("/admin/returns", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const { status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const offset = (Number(page) - 1) * Number(limit);

  let query = db
    .select({
      ret: returnsTable,
      user_name: usersTable.name,
      user_email: usersTable.email,
    })
    .from(returnsTable)
    .leftJoin(usersTable, eq(returnsTable.userId, usersTable.id))
    .$dynamic();

  if (status && status !== "all") {
    query = query.where(eq(returnsTable.status, status));
  }

  const [rows, [{ count }]] = await Promise.all([
    query.orderBy(desc(returnsTable.createdAt)).limit(Number(limit)).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(returnsTable)
      .where(status && status !== "all" ? eq(returnsTable.status, status) : sql`1=1`),
  ]);

  res.json({
    returns: rows.map(({ ret, user_name, user_email }) => ({
      ...mapReturn(ret),
      user_name,
      user_email,
    })),
    total: count,
  });
});

/* ─── ADMIN: stats summary ──────────────────────────────────── */
router.get("/admin/returns/stats", requireAuth, requireRole("admin"), async (_req: AuthRequest, res): Promise<void> => {
  const rows = await db
    .select({ status: returnsTable.status, count: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(refund_amount),0)::real` })
    .from(returnsTable)
    .groupBy(returnsTable.status);

  const stats: Record<string, { count: number; total: number }> = {};
  for (const r of rows) stats[r.status] = { count: r.count, total: r.total };

  res.json({
    pending: stats.pending ?? { count: 0, total: 0 },
    approved: stats.approved ?? { count: 0, total: 0 },
    rejected: stats.rejected ?? { count: 0, total: 0 },
    refunded: stats.refunded ?? { count: 0, total: 0 },
  });
});

/* ─── ADMIN: get single return ──────────────────────────────── */
router.get("/admin/returns/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);

  const [row] = await db
    .select({
      ret: returnsTable,
      user_name: usersTable.name,
      user_email: usersTable.email,
      order_payment_method: ordersTable.paymentMethod,
      order_total: ordersTable.total,
      order_items: ordersTable.items,
    })
    .from(returnsTable)
    .leftJoin(usersTable, eq(returnsTable.userId, usersTable.id))
    .leftJoin(ordersTable, eq(returnsTable.orderId, ordersTable.id))
    .where(eq(returnsTable.id, id));

  if (!row) { res.status(404).json({ error: "Not found" }); return; }

  res.json({
    ...mapReturn(row.ret),
    user_name: row.user_name,
    user_email: row.user_email,
    order_payment_method: row.order_payment_method,
    order_total: row.order_total,
    order_items: row.order_items,
  });
});

/* ─── ADMIN: approve / reject / process refund ──────────────── */
router.patch("/admin/returns/:id", requireAuth, requireRole("admin"), async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  const { action, refund_amount, refund_method, admin_notes } = req.body as {
    action: "approve" | "reject" | "refund";
    refund_amount?: number;
    refund_method?: "wallet" | "original_payment";
    admin_notes?: string;
  };

  const [ret] = await db.select().from(returnsTable).where(eq(returnsTable.id, id));
  if (!ret) { res.status(404).json({ error: "Return not found" }); return; }

  if (action === "approve") {
    if (ret.status !== "pending") {
      res.status(400).json({ error: "Only pending returns can be approved" });
      return;
    }
    await db.update(returnsTable).set({
      status: "approved",
      refundAmount: refund_amount ?? ret.refundAmount,
      refundMethod: refund_method ?? "wallet",
      adminNotes: admin_notes ?? ret.adminNotes,
      updatedAt: new Date(),
    }).where(eq(returnsTable.id, id));

  } else if (action === "reject") {
    if (ret.status !== "pending") {
      res.status(400).json({ error: "Only pending returns can be rejected" });
      return;
    }
    await db.update(returnsTable).set({
      status: "rejected",
      adminNotes: admin_notes ?? ret.adminNotes,
      updatedAt: new Date(),
    }).where(eq(returnsTable.id, id));

  } else if (action === "refund") {
    if (ret.status !== "approved") {
      res.status(400).json({ error: "Only approved returns can be refunded" });
      return;
    }

    const amount = refund_amount ?? ret.refundAmount ?? 0;
    if (amount <= 0) {
      res.status(400).json({ error: "Refund amount must be greater than 0" });
      return;
    }

    const method = refund_method ?? ret.refundMethod ?? "wallet";

    // Credit buyer's wallet
    if (method === "wallet") {
      const wallet = await getOrCreateWallet(ret.userId);
      await db.update(walletsTable).set({
        availableBalance: sql`${walletsTable.availableBalance} + ${amount}`,
        totalEarned: sql`${walletsTable.totalEarned} + ${amount}`,
        updatedAt: new Date(),
      }).where(eq(walletsTable.id, wallet.id));

      await db.insert(walletTransactionsTable).values({
        walletId: wallet.id,
        type: "refund",
        amount,
        currency: "USD",
        description: `Refund for return #${id} (Order ${ret.orderNumber})`,
        status: "completed",
        referenceId: `return-${id}`,
      });
    }

    // Update order status to refunded
    await db.update(ordersTable).set({ status: "refunded" }).where(eq(ordersTable.id, ret.orderId));

    // Mark return as refunded
    await db.update(returnsTable).set({
      status: "refunded",
      refundAmount: amount,
      refundMethod: method,
      adminNotes: admin_notes ?? ret.adminNotes,
      updatedAt: new Date(),
    }).where(eq(returnsTable.id, id));

  } else {
    res.status(400).json({ error: "action must be approve, reject, or refund" });
    return;
  }

  const [updated] = await db.select().from(returnsTable).where(eq(returnsTable.id, id));
  res.json(mapReturn(updated));
});

export default router;
