/**
 * Email service.
 *
 * Priority order:
 *  1. Resend (set RESEND_API_KEY + RESEND_FROM)
 *  2. SMTP  (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS)
 *  3. Console log (development fallback)
 */

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

function logEmail(opts: EmailOptions) {
  const border = "═".repeat(60);
  console.log(`\n╔${border}╗`);
  console.log(`║  📧 EMAIL (no email provider configured — not sent)   ║`);
  console.log(`╠${border}╣`);
  console.log(`║  To:      ${opts.to.padEnd(49)}║`);
  console.log(`║  Subject: ${opts.subject.slice(0, 49).padEnd(49)}║`);
  console.log(`╠${border}╣`);
  const text = opts.html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const chunks = text.match(/.{1,56}/g) ?? [];
  chunks.forEach((c) => console.log(`║  ${c.padEnd(57)}║`));
  console.log(`╚${border}╝\n`);
}

async function sendViaResend(opts: EmailOptions): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const from = process.env.RESEND_FROM ?? "NekSell <noreply@neksell.com>";
    const { error } = await resend.emails.send({
      from,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    });
    if (error) {
      console.error("[email] Resend error:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] Resend exception:", err);
    return false;
  }
}

async function sendViaSmtp(opts: EmailOptions): Promise<boolean> {
  const hasSmtp = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;
  if (!hasSmtp) return false;
  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.default.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM ?? `"NekSell" <noreply@neksell.com>`,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    });
    return true;
  } catch (err) {
    console.error("[email] SMTP error:", err);
    return false;
  }
}

export async function sendEmail(opts: EmailOptions): Promise<void> {
  if (await sendViaResend(opts)) return;
  if (await sendViaSmtp(opts)) return;
  logEmail(opts);
}

/* ── Email templates ─────────────────────────────────────── */

export function orderConfirmationEmail(order: {
  order_number: string;
  customer_name: string;
  items: { name: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  discount_amount: number;
  shipping_cost: number;
  tax_amount: number;
  total_amount: number;
  shipping_address: any;
  payment_method: string;
  notes?: string | null;
  tracking_url: string;
}): EmailOptions {
  const addr = order.shipping_address ?? {};
  const itemRows = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0">${i.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:center">${i.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:right">$${i.total.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px">
<tr><td align="center">
<table width="580" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">

  <!-- Header -->
  <tr><td style="background:linear-gradient(135deg,#f97316,#fb923c);padding:32px;text-align:center">
    <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800">NekSell</h1>
    <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:16px">Order Confirmed! 🎉</p>
  </td></tr>

  <!-- Body -->
  <tr><td style="padding:32px">
    <p style="color:#374151;font-size:16px;margin:0 0 8px">Hi ${order.customer_name},</p>
    <p style="color:#6b7280;font-size:14px;margin:0 0 24px">Thank you for your order. We've received your purchase and it's being processed.</p>

    <!-- Order number -->
    <div style="background:#fff7ed;border:2px solid #fed7aa;border-radius:10px;padding:16px;text-align:center;margin-bottom:24px">
      <p style="color:#9a3412;font-size:12px;font-weight:600;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px">Your Order Number</p>
      <p style="color:#ea580c;font-size:28px;font-weight:800;margin:0;letter-spacing:2px">${order.order_number}</p>
      <p style="color:#6b7280;font-size:12px;margin:8px 0 0">Use this number to track your order</p>
    </div>

    <!-- Items table -->
    <h3 style="color:#111827;font-size:15px;margin:0 0 12px;padding-bottom:8px;border-bottom:2px solid #f3f4f6">Order Items</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
      <thead>
        <tr style="background:#f9fafb">
          <th style="padding:8px 12px;text-align:left;color:#6b7280;font-weight:600">Product</th>
          <th style="padding:8px 12px;text-align:center;color:#6b7280;font-weight:600">Qty</th>
          <th style="padding:8px 12px;text-align:right;color:#6b7280;font-weight:600">Total</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <!-- Totals -->
    <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin-top:16px">
      <tr><td style="padding:4px 12px;color:#6b7280">Subtotal</td><td style="padding:4px 12px;text-align:right;color:#374151">$${order.subtotal.toFixed(2)}</td></tr>
      ${order.discount_amount > 0 ? `<tr><td style="padding:4px 12px;color:#16a34a">Discount</td><td style="padding:4px 12px;text-align:right;color:#16a34a">−$${order.discount_amount.toFixed(2)}</td></tr>` : ""}
      <tr><td style="padding:4px 12px;color:#6b7280">Shipping</td><td style="padding:4px 12px;text-align:right;color:#374151">${order.shipping_cost === 0 ? "Free" : `$${order.shipping_cost.toFixed(2)}`}</td></tr>
      ${order.tax_amount > 0 ? `<tr><td style="padding:4px 12px;color:#6b7280">Tax</td><td style="padding:4px 12px;text-align:right;color:#374151">$${order.tax_amount.toFixed(2)}</td></tr>` : ""}
      <tr style="border-top:2px solid #f3f4f6"><td style="padding:10px 12px;font-weight:700;font-size:16px;color:#111827">Total</td><td style="padding:10px 12px;text-align:right;font-weight:700;font-size:16px;color:#ea580c">$${order.total_amount.toFixed(2)}</td></tr>
    </table>

    <!-- Shipping address -->
    <div style="margin-top:24px;background:#f9fafb;border-radius:8px;padding:16px">
      <h4 style="color:#374151;font-size:13px;font-weight:700;margin:0 0 8px;text-transform:uppercase;letter-spacing:0.5px">📦 Shipping To</h4>
      <p style="color:#6b7280;font-size:13px;margin:0;line-height:1.6">
        ${addr.full_name ?? ""}<br/>
        ${addr.line1 ?? ""}${addr.line2 ? ", " + addr.line2 : ""}<br/>
        ${addr.city ?? ""}${addr.state ? ", " + addr.state : ""} ${addr.zip ?? ""}<br/>
        ${addr.country ?? ""}
      </p>
    </div>

    ${order.notes ? `<div style="margin-top:16px;background:#fefce8;border-radius:8px;padding:16px;border-left:4px solid #fde047"><p style="color:#713f12;font-size:13px;margin:0"><strong>Special Instructions:</strong> ${order.notes}</p></div>` : ""}

    <!-- Track button -->
    <div style="text-align:center;margin-top:28px">
      <a href="${order.tracking_url}" style="display:inline-block;background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700">Track Your Order →</a>
    </div>

    <p style="color:#9ca3af;font-size:12px;text-align:center;margin-top:28px">
      Payment via ${order.payment_method.replace(/_/g, " ")} · NekSell Marketplace
    </p>
  </td></tr>

  <!-- Footer -->
  <tr><td style="background:#f9fafb;padding:20px;text-align:center">
    <p style="color:#9ca3af;font-size:12px;margin:0">© ${new Date().getFullYear()} NekSell. All rights reserved.</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { to: "", subject: `Order Confirmed — ${order.order_number}`, html };
}

export function welcomeVerificationEmail(opts: {
  name: string;
  role: string;
  verify_url: string;
  otp_code: string;
}): EmailOptions {
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">

  <tr><td style="background:linear-gradient(135deg,#f97316,#fb923c);padding:32px;text-align:center">
    <h1 style="color:#fff;margin:0;font-size:26px;font-weight:800">Welcome to NekSell!</h1>
    <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:15px">Let's verify your account</p>
  </td></tr>

  <tr><td style="padding:32px">
    <p style="color:#374151;font-size:15px;margin:0 0 8px">Hi ${opts.name},</p>
    <p style="color:#6b7280;font-size:14px;margin:0 0 24px">
      Thanks for signing up as a ${opts.role} on NekSell. Please confirm your email address to activate your account.
    </p>

    <div style="text-align:center;margin-bottom:24px">
      <a href="${opts.verify_url}" style="display:inline-block;background:#ea580c;color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:700">Verify My Email →</a>
    </div>

    <p style="color:#9ca3af;font-size:12px;text-align:center;margin:0 0 24px">
      Or copy this link into your browser:<br/>
      <span style="color:#6b7280;word-break:break-all">${opts.verify_url}</span>
    </p>

    <div style="background:#fff7ed;border:2px solid #fed7aa;border-radius:10px;padding:16px;text-align:center">
      <p style="color:#9a3412;font-size:12px;font-weight:600;margin:0 0 4px;text-transform:uppercase;letter-spacing:1px">Your Verification Code</p>
      <p style="color:#ea580c;font-size:28px;font-weight:800;margin:0;letter-spacing:4px">${opts.otp_code}</p>
      <p style="color:#6b7280;font-size:12px;margin:8px 0 0">Valid for 15 minutes</p>
    </div>
    ${opts.role === "seller" ? `<p style="color:#6b7280;font-size:13px;margin-top:24px">As a seller, you'll also need to verify your phone number and submit company documents before you can list products. You can do this anytime from your Seller Dashboard.</p>` : ""}
  </td></tr>

  <tr><td style="background:#f9fafb;padding:20px;text-align:center">
    <p style="color:#9ca3af;font-size:12px;margin:0">© ${new Date().getFullYear()} NekSell. All rights reserved.</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { to: "", subject: "Welcome to NekSell — Verify your email", html };
}

export function sellerOrderEmail(order: {
  order_number: string;
  seller_name: string;
  items: { name: string; quantity: number; price: number; total: number }[];
  subtotal: number;
  shipping_address: any;
}): EmailOptions {
  const addr = order.shipping_address ?? {};
  const itemRows = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0">${i.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:center">${i.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;text-align:right">$${i.total.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;background:#f5f5f5;padding:32px 16px">
<table width="580" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;margin:0 auto;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
  <tr><td style="background:linear-gradient(135deg,#1e40af,#3b82f6);padding:24px 32px">
    <h2 style="color:#fff;margin:0;font-size:20px">🛒 New Order Received!</h2>
    <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px">Order ${order.order_number}</p>
  </td></tr>
  <tr><td style="padding:32px">
    <p style="color:#374151;font-size:15px;margin:0 0 20px">Hi ${order.seller_name}, you have a new order on NekSell!</p>
    <h3 style="color:#111827;font-size:14px;margin:0 0 10px">Items to Fulfil</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px">
      <thead><tr style="background:#f9fafb">
        <th style="padding:8px 12px;text-align:left;color:#6b7280">Product</th>
        <th style="padding:8px 12px;text-align:center;color:#6b7280">Qty</th>
        <th style="padding:8px 12px;text-align:right;color:#6b7280">Total</th>
      </tr></thead>
      <tbody>${itemRows}</tbody>
    </table>
    <div style="margin-top:20px;background:#f0fdf4;border-radius:8px;padding:16px">
      <h4 style="color:#166534;font-size:13px;font-weight:700;margin:0 0 8px">Ship To</h4>
      <p style="color:#374151;font-size:13px;margin:0;line-height:1.6">
        ${addr.full_name ?? ""}<br/>
        ${addr.line1 ?? ""}${addr.line2 ? ", " + addr.line2 : ""}<br/>
        ${addr.city ?? ""}${addr.state ? ", " + addr.state : ""} ${addr.zip ?? ""}<br/>
        ${addr.country ?? ""}
      </p>
    </div>
    <p style="color:#6b7280;font-size:12px;margin-top:20px">Please log in to your Seller Dashboard to confirm and fulfil this order.</p>
  </td></tr>
  <tr><td style="background:#f9fafb;padding:16px;text-align:center">
    <p style="color:#9ca3af;font-size:12px;margin:0">NekSell Seller Notifications</p>
  </td></tr>
</table>
</body>
</html>`;

  return { to: "", subject: `New Order ${order.order_number} — Action Required`, html };
}
