import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { getUncachableStripeClient } from "../lib/stripeClient";

const router = Router();

/* ── GET /payments/config ── publishable key for frontend */
router.get("/payments/config", async (_req, res): Promise<void> => {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;
  if (!hostname || !xReplitToken) {
    res.json({ publishableKey: null });
    return;
  }
  try {
    const resp = await fetch(
      `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=stripe`,
      { headers: { Accept: "application/json", X_REPLIT_TOKEN: xReplitToken }, signal: AbortSignal.timeout(10_000) },
    );
    if (!resp.ok) { res.json({ publishableKey: null }); return; }
    const data = await resp.json() as Record<string, any>;
    const settings = data.items?.[0]?.settings ?? {};
    const publishableKey: string | null = settings.publishable_key ?? settings.publishable ?? null;
    res.json({ publishableKey });
  } catch {
    res.json({ publishableKey: null });
  }
});

/* ── POST /payments/stripe/create-intent ── */
router.post("/payments/stripe/create-intent", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { amount, currency = "usd", orderId } = req.body as { amount: number; currency?: string; orderId?: number };
  if (!amount || amount <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }
  try {
    const stripe = await getUncachableStripeClient();
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      automatic_payment_methods: { enabled: true },
      metadata: { orderId: String(orderId ?? ""), userId: String(req.user!.id) },
    });
    if (orderId) {
      await db.update(ordersTable)
        .set({ paymentId: intent.id, paymentStatus: "pending" })
        .where(eq(ordersTable.id, orderId));
    }
    res.json({ clientSecret: intent.client_secret, paymentIntentId: intent.id });
  } catch (err: any) {
    req.log.error({ err }, "Stripe create-intent error");
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /payments/stripe/confirm ── called after successful payment */
router.post("/payments/stripe/confirm", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { paymentIntentId, orderId } = req.body as { paymentIntentId: string; orderId: number };
  if (!paymentIntentId || !orderId) {
    res.status(400).json({ error: "Missing paymentIntentId or orderId" });
    return;
  }
  try {
    const stripe = await getUncachableStripeClient();
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    const paid = intent.status === "succeeded";
    await db.update(ordersTable)
      .set({ paymentStatus: paid ? "paid" : "failed", status: paid ? "confirmed" : "pending" })
      .where(eq(ordersTable.id, orderId));
    res.json({ success: paid, status: intent.status });
  } catch (err: any) {
    req.log.error({ err }, "Stripe confirm error");
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /payments/paypal/create-order ── */
router.post("/payments/paypal/create-order", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { amount, currency = "USD", orderId } = req.body as { amount: number; currency?: string; orderId?: number };
  if (!amount || amount <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_SANDBOX === "false"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

  if (!clientId || !clientSecret) {
    res.status(503).json({ error: "PayPal is not configured. Please set PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET." });
    return;
  }
  try {
    const tokenResp = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
      },
      body: "grant_type=client_credentials",
    });
    const tokenData = await tokenResp.json() as { access_token: string };

    const orderResp = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenData.access_token}` },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{ amount: { currency_code: currency.toUpperCase(), value: amount.toFixed(2) } }],
      }),
    });
    const paypalOrder = await orderResp.json() as { id: string };

    if (orderId) {
      await db.update(ordersTable)
        .set({ paymentId: paypalOrder.id, paymentStatus: "pending" })
        .where(eq(ordersTable.id, orderId));
    }
    res.json({ paypalOrderId: paypalOrder.id });
  } catch (err: any) {
    req.log.error({ err }, "PayPal create-order error");
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /payments/paypal/capture ── called after buyer approval */
router.post("/payments/paypal/capture", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { paypalOrderId, orderId } = req.body as { paypalOrderId: string; orderId: number };
  if (!paypalOrderId || !orderId) {
    res.status(400).json({ error: "Missing paypalOrderId or orderId" });
    return;
  }
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_SANDBOX === "false"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

  if (!clientId || !clientSecret) {
    res.status(503).json({ error: "PayPal not configured" });
    return;
  }
  try {
    const tokenResp = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: "Basic " + Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
      },
      body: "grant_type=client_credentials",
    });
    const tokenData = await tokenResp.json() as { access_token: string };

    const captureResp = await fetch(`${baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenData.access_token}` },
    });
    const captured = await captureResp.json() as { status: string };
    const paid = captured.status === "COMPLETED";

    await db.update(ordersTable)
      .set({ paymentStatus: paid ? "paid" : "failed", status: paid ? "confirmed" : "pending" })
      .where(eq(ordersTable.id, orderId));

    res.json({ success: paid, status: captured.status });
  } catch (err: any) {
    req.log.error({ err }, "PayPal capture error");
    res.status(500).json({ error: err.message });
  }
});

export default router;
