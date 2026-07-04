import { Router } from "express";
import { db, ordersTable, productsTable, usersTable, sellersTable } from "@workspace/db";
import { desc, sql, gte, and, eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

router.get("/dashboard/summary", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const [orderStats] = await db.select({
    total: sql<number>`count(*)::int`,
    revenue: sql<number>`coalesce(sum(total), 0)::float`,
    pending: sql<number>`count(*) filter (where status = 'pending')::int`,
  }).from(ordersTable);

  const [productCount] = await db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(eq(productsTable.status, "active"));
  const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable);
  const [sellerCount] = await db.select({ count: sql<number>`count(*)::int` }).from(sellersTable);

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [newUsers] = await db.select({ count: sql<number>`count(*)::int` }).from(usersTable).where(gte(usersTable.createdAt, today));
  const [ordersToday] = await db.select({ count: sql<number>`count(*)::int` }).from(ordersTable).where(gte(ordersTable.createdAt, today));

  res.json({
    total_orders: orderStats.total,
    total_revenue: orderStats.revenue,
    total_products: productCount.count,
    total_users: userCount.count,
    pending_orders: orderStats.pending,
    total_sellers: sellerCount.count,
    new_users_today: newUsers.count,
    orders_today: ordersToday.count,
  });
});

router.get("/dashboard/recent-orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const conditions = req.user!.role !== "admin" ? [eq(ordersTable.userId, req.user!.id)] : [];
  const orders = await db.select().from(ordersTable).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(ordersTable.createdAt)).limit(10);
  res.json(orders.map((o) => ({
    id: o.id, user_id: o.userId, status: o.status, payment_status: "pending",
    subtotal: o.subtotal, shipping_cost: o.shipping, discount_amount: o.discount,
    total_amount: o.total, items: o.items, shipping_address: o.shippingAddress,
    notes: o.notes, created_at: o.createdAt,
  })));
});

router.get("/dashboard/top-products", requireAuth, async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).where(eq(productsTable.status, "active")).orderBy(desc(productsTable.salesCount)).limit(5);
  res.json(products.map((p) => ({
    id: p.id, seller_id: p.sellerId, category_id: p.categoryId, name: p.title,
    slug: p.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    description: p.description, price: p.price, compare_price: p.originalPrice,
    sku: p.sku, stock: p.stock, images: p.images, status: p.status,
    is_featured: p.isFeatured, sales_count: p.salesCount,
    rating: p.rating, review_count: p.reviewCount, created_at: p.createdAt,
  })));
});

router.get("/dashboard/revenue-chart", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const days = 7;
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const conditions = [gte(ordersTable.createdAt, date), sql`${ordersTable.createdAt} < ${nextDate}`];
    if (req.user!.role !== "admin") {
      conditions.push(eq(ordersTable.userId, req.user!.id));
    }

    const [stats] = await db.select({
      revenue: sql<number>`coalesce(sum(total), 0)::float`,
      orders: sql<number>`count(*)::int`,
    }).from(ordersTable).where(and(...conditions));

    data.push({ date: date.toISOString().split("T")[0], revenue: stats.revenue, orders: stats.orders });
  }
  res.json(data);
});

export default router;
