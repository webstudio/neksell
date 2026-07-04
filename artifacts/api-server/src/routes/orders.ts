import { Router } from "express";
import { db, ordersTable, productsTable, couponsTable, taxRatesTable, usersTable, sellersTable, siteSettingsTable, affiliateLinksTable, affiliateEarningsTable, affiliatesTable, walletsTable, walletTransactionsTable } from "@workspace/db";
import { eq, and, sql, isNull, or, gt, inArray } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { sendEmail, orderConfirmationEmail, sellerOrderEmail } from "../lib/email";

const router = Router();

function mapOrder(o: typeof ordersTable.$inferSelect) {
  return {
    id: o.id,
    order_number: (o as any).orderNumber,
    user_id: o.userId,
    status: o.status,
    payment_status: "pending",
    payment_method: o.paymentMethod,
    subtotal: o.subtotal,
    shipping_cost: o.shipping,
    discount_amount: o.discount,
    tax_amount: o.tax,
    total_amount: o.total,
    items: o.items,
    shipping_address: o.shippingAddress,
    notes: o.notes,
    affiliate_code: (o as any).affiliateCode ?? null,
    affiliate_link_id: (o as any).affiliateLinkId ?? null,
    created_at: o.createdAt,
  };
}

/* ── Public: track order by order number ── */
router.get("/orders/track/:orderNumber", async (req, res): Promise<void> => {
  const orderNumber = String(req.params.orderNumber).trim().toUpperCase();
  const [order] = await db
    .select({
      id: ordersTable.id,
      orderNumber: (ordersTable as any).orderNumber,
      status: ordersTable.status,
      createdAt: ordersTable.createdAt,
      items: ordersTable.items,
      total: ordersTable.total,
      shippingAddress: ordersTable.shippingAddress,
    })
    .from(ordersTable)
    .where(sql`UPPER(${(ordersTable as any).orderNumber}) = ${orderNumber}`);

  if (!order) {
    res.status(404).json({ error: "Order not found. Please check the order number and try again." });
    return;
  }

  const STATUS_STEPS = ["pending", "processing", "shipped", "out_for_delivery", "delivered"];
  const stepIndex = STATUS_STEPS.indexOf(order.status ?? "pending");

  res.json({
    order_number: order.orderNumber,
    status: order.status,
    placed_at: order.createdAt,
    item_count: Array.isArray(order.items) ? (order.items as any[]).length : 0,
    total: order.total,
    shipping_address: {
      city: (order.shippingAddress as any)?.city,
      country: (order.shippingAddress as any)?.country,
    },
    timeline: STATUS_STEPS.map((step, i) => ({
      step,
      label: step.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      done: i <= stepIndex,
      active: i === stepIndex,
    })),
  });
});

router.get("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const page = parseInt(String(req.query.page || "1"), 10);
  const limit = parseInt(String(req.query.limit || "20"), 10);
  const offset = (page - 1) * limit;

  const conditions = [];
  if (req.user!.role !== "admin") {
    conditions.push(eq(ordersTable.userId, req.user!.id));
  }
  if (req.query.status) {
    conditions.push(eq(ordersTable.status, String(req.query.status)));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [orders, countResult] = await Promise.all([
    db.select().from(ordersTable).where(whereClause).orderBy(sql`${ordersTable.createdAt} DESC`).limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(ordersTable).where(whereClause),
  ]);

  res.json({ orders: orders.map(mapOrder), total: countResult[0]?.count ?? 0, page, limit });
});

router.post("/orders", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { items, shippingAddress, shipping_address, couponCode, coupon_code, paymentMethod, payment_method, notes, affiliate_code } = req.body;
  const addr = shippingAddress ?? shipping_address;
  const code = (couponCode ?? coupon_code ?? "").toString().trim().toUpperCase();
  const method = paymentMethod ?? payment_method ?? "card";
  const refCode = (affiliate_code ?? "").toString().trim();

  if (!items || !items.length || !addr) {
    res.status(400).json({ error: "Items and shipping address required" }); return;
  }

  let subtotal = 0;
  const orderItems: any[] = [];
  const productIds: number[] = items.map((i: any) => i.product_id);

  for (const item of items) {
    const pid = item.product_id;
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, pid));
    if (!product) { res.status(400).json({ error: `Product ${pid} not found` }); return; }
    if (product.isB2b && product.moq && item.quantity < product.moq) {
      res.status(400).json({
        error: `"${product.title}" is a bulk (B2B) product with a minimum order quantity of ${product.moq} units.`,
        code: "MOQ_NOT_MET",
        moq: product.moq,
      });
      return;
    }
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    orderItems.push({ product_id: pid, quantity: item.quantity, price: product.price, name: product.title, total: lineTotal });
  }

  const shipping = subtotal > 100 ? 0 : 9.99;

  /* ── Coupon ── */
  let discount = 0;
  let appliedCoupon: typeof couponsTable.$inferSelect | null = null;
  if (code) {
    const now = new Date();
    const [coupon] = await db.select().from(couponsTable).where(
      and(eq(couponsTable.code, code), eq(couponsTable.isActive, true),
        or(isNull(couponsTable.expiresAt), gt(couponsTable.expiresAt, now)))
    );
    if (!coupon) { res.status(400).json({ error: `Coupon "${code}" is invalid or expired` }); return; }
    if (coupon.maxUses !== null && coupon.usageCount >= coupon.maxUses) {
      res.status(400).json({ error: `Coupon "${code}" has reached its usage limit` }); return;
    }
    if (coupon.minOrderAmount !== null && subtotal < coupon.minOrderAmount) {
      res.status(400).json({ error: `Minimum order amount for this coupon is $${coupon.minOrderAmount.toFixed(2)}` }); return;
    }
    discount = coupon.discountType === "percentage"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;
    if (coupon.maxDiscount !== null) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(discount, subtotal);
    appliedCoupon = coupon;
  }

  /* ── Tax (country-specific, respects global tax_enabled setting) ── */
  let tax = 0;
  const [siteSettings] = await db
    .select({ taxEnabled: siteSettingsTable.taxEnabled })
    .from(siteSettingsTable)
    .where(eq(siteSettingsTable.id, "default"));
  const taxGloballyEnabled = siteSettings?.taxEnabled !== false;

  if (taxGloballyEnabled) {
    const selectedCountry = (addr.country ?? "").trim().toUpperCase();
    if (selectedCountry) {
      const [countryRate] = await db
        .select()
        .from(taxRatesTable)
        .where(and(eq(taxRatesTable.isActive, true), sql`UPPER(${taxRatesTable.region}) = ${selectedCountry}`));
      if (countryRate) {
        const base = countryRate.appliesToShipping ? (subtotal - discount) + shipping : (subtotal - discount);
        tax = (base * countryRate.rate) / 100;
      }
    }
  }

  const total = Math.max(0, subtotal - discount) + shipping + tax;
  const orderNumber = `ORD-${Date.now()}`;

  const [order] = await db
    .insert(ordersTable)
    .values({ userId: req.user!.id, orderNumber, items: orderItems, subtotal, shipping, discount, tax, total, shippingAddress: addr, paymentMethod: method, notes: notes ?? null })
    .returning();

  if (appliedCoupon) {
    await db.update(couponsTable).set({ usageCount: (appliedCoupon.usageCount ?? 0) + 1 }).where(eq(couponsTable.id, appliedCoupon.id));
  }

  /* ── Affiliate attribution: create pending earnings for the referring affiliate ── */
  if (refCode) {
    let affiliateId: number | null = null;
    let linkId: number | null = null;
    let linkSellerId: number | null = null;
    let linkCommissionRate: number | null = null;

    const [link] = await db.select().from(affiliateLinksTable).where(eq(affiliateLinksTable.code, refCode));
    if (link) {
      affiliateId = link.affiliateId;
      linkId = link.id;
      linkSellerId = link.sellerId;
      linkCommissionRate = link.commissionRate;
    } else {
      const [aff] = await db.select().from(affiliatesTable).where(eq(affiliatesTable.referralCode, refCode));
      if (aff) affiliateId = aff.id;
    }

    if (affiliateId) {
      const productsForOrder = await db.select({ id: productsTable.id, sellerId: productsTable.sellerId })
        .from(productsTable).where(inArray(productsTable.id, productIds));

      const sellerTotals = new Map<number, number>();
      for (const oi of orderItems) {
        const product = productsForOrder.find((p) => p.id === oi.product_id);
        if (product?.sellerId) {
          sellerTotals.set(product.sellerId, (sellerTotals.get(product.sellerId) ?? 0) + oi.total);
        }
      }

      let totalCommission = 0;
      for (const [sellerId, lineTotal] of sellerTotals) {
        let commissionRate = linkSellerId && linkSellerId === sellerId ? linkCommissionRate : null;
        if (commissionRate == null && !linkSellerId) commissionRate = linkCommissionRate;
        if (commissionRate == null) {
          const [seller] = await db.select({ rate: sellersTable.affiliateCommissionRate }).from(sellersTable).where(eq(sellersTable.id, sellerId));
          commissionRate = seller?.rate ?? null;
        }
        if (!commissionRate || commissionRate <= 0) continue;
        const amount = (lineTotal * commissionRate) / 100;
        if (amount <= 0) continue;
        totalCommission += amount;

        await db.insert(affiliateEarningsTable).values({
          affiliateId, orderId: order.id, linkId: linkId ?? undefined, sellerId, commissionRate, amount, status: "pending",
        });
      }

      if (totalCommission > 0) {
        await db.update(affiliatesTable).set({
          pendingBalance: sql`${affiliatesTable.pendingBalance} + ${totalCommission}`,
        }).where(eq(affiliatesTable.id, affiliateId));

        if (linkId) {
          await db.update(affiliateLinksTable).set({
            conversions: sql`${affiliateLinksTable.conversions} + 1`,
            earned: sql`${affiliateLinksTable.earned} + ${totalCommission}`,
          }).where(eq(affiliateLinksTable.id, linkId));
        }

        await db.update(ordersTable).set({ affiliateCode: refCode, affiliateLinkId: linkId ?? undefined }).where(eq(ordersTable.id, order.id));
        order.affiliateCode = refCode;
        order.affiliateLinkId = linkId;
      }
    }
  }

  /* ── Email notifications ── */
  try {
    const [customer] = await db.select({ email: usersTable.email, name: usersTable.name })
      .from(usersTable).where(eq(usersTable.id, req.user!.id));

    const baseUrl = process.env.REPLIT_DOMAINS
      ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
      : "http://localhost:80";
    const trackingUrl = `${baseUrl}/track-order?order=${orderNumber}`;

    if (customer) {
      const tmpl = orderConfirmationEmail({
        order_number: orderNumber,
        customer_name: customer.name,
        items: orderItems,
        subtotal,
        discount_amount: discount,
        shipping_cost: shipping,
        tax_amount: tax,
        total_amount: total,
        shipping_address: addr,
        payment_method: method,
        notes,
        tracking_url: trackingUrl,
      });
      await sendEmail({ ...tmpl, to: customer.email });
    }

    /* notify each seller whose products appear in the order */
    const products = await db.select({ id: productsTable.id, sellerId: productsTable.sellerId })
      .from(productsTable).where(inArray(productsTable.id, productIds));

    const sellerIdSet = new Set(products.map((p) => p.sellerId).filter(Boolean) as number[]);
    if (sellerIdSet.size > 0) {
      const sellers = await db
        .select({ id: sellersTable.id, businessName: sellersTable.businessName, userId: sellersTable.userId })
        .from(sellersTable)
        .where(inArray(sellersTable.id, [...sellerIdSet]));

      for (const seller of sellers) {
        const [sellerUser] = await db.select({ email: usersTable.email })
          .from(usersTable).where(eq(usersTable.id, seller.userId));
        if (!sellerUser) continue;

        const sellerItems = orderItems.filter((oi) => {
          const product = products.find((p) => p.id === oi.product_id);
          return product?.sellerId === seller.id;
        });

        const tmpl = sellerOrderEmail({
          order_number: orderNumber,
          seller_name: seller.businessName,
          items: sellerItems,
          subtotal: sellerItems.reduce((s, i) => s + i.total, 0),
          shipping_address: addr,
        });
        await sendEmail({ ...tmpl, to: sellerUser.email });
      }
    }
  } catch (emailErr) {
    // email errors should never fail the order
    console.error("Email error (non-fatal):", emailErr);
  }

  res.status(201).json(mapOrder(order));
});

router.get("/orders/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  if (req.user!.role !== "admin" && order.userId !== req.user!.id) {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  res.json(mapOrder(order));
});

async function settleAffiliateEarnings(orderId: number) {
  const earnings = await db.select().from(affiliateEarningsTable)
    .where(and(eq(affiliateEarningsTable.orderId, orderId), eq(affiliateEarningsTable.status, "pending")));
  if (!earnings.length) return;

  const byAffiliate = new Map<number, number>();
  for (const e of earnings) {
    byAffiliate.set(e.affiliateId, (byAffiliate.get(e.affiliateId) ?? 0) + e.amount);
  }

  await db.update(affiliateEarningsTable)
    .set({ status: "available", settledAt: sql`now()` })
    .where(and(eq(affiliateEarningsTable.orderId, orderId), eq(affiliateEarningsTable.status, "pending")));

  for (const [affiliateId, amount] of byAffiliate) {
    await db.update(affiliatesTable).set({
      pendingBalance: sql`GREATEST(${affiliatesTable.pendingBalance} - ${amount}, 0)`,
      availableBalance: sql`${affiliatesTable.availableBalance} + ${amount}`,
      totalEarned: sql`${affiliatesTable.totalEarned} + ${amount}`,
    }).where(eq(affiliatesTable.id, affiliateId));

    const [affiliate] = await db.select({ userId: affiliatesTable.userId }).from(affiliatesTable).where(eq(affiliatesTable.id, affiliateId));
    if (!affiliate) continue;

    let [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, affiliate.userId));
    if (!wallet) {
      [wallet] = await db.insert(walletsTable).values({ userId: affiliate.userId }).returning();
    }

    await db.update(walletsTable).set({
      availableBalance: sql`${walletsTable.availableBalance} + ${amount}`,
      totalEarned: sql`${walletsTable.totalEarned} + ${amount}`,
      updatedAt: sql`now()`,
    }).where(eq(walletsTable.id, wallet.id));

    await db.insert(walletTransactionsTable).values({
      walletId: wallet.id,
      type: "affiliate_commission",
      amount,
      description: `Affiliate commission settled for order #${orderId}`,
      status: "completed",
      referenceId: String(orderId),
    });
  }
}

router.patch("/orders/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = parseInt(Array.isArray(req.params.id) ? req.params.id[0] : req.params.id, 10);
  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) { res.status(404).json({ error: "Order not found" }); return; }

  const { status } = req.body;
  if (!status) { res.status(400).json({ error: "Status required" }); return; }

  const [updated] = await db.update(ordersTable).set({ status }).where(eq(ordersTable.id, id)).returning();

  if (status === "delivered" && order.status !== "delivered") {
    await settleAffiliateEarnings(id);
  }

  res.json(mapOrder(updated));
});

export default router;
