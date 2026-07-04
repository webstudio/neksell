import { Router } from "express";
import { db, usersTable, sessionsTable, walletsTable, verificationCodesTable, sellersTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import crypto from "crypto";
import { requireAuth, optionalAuth, type AuthRequest } from "../middlewares/auth";
import { sendEmail, welcomeVerificationEmail } from "../lib/email";
import { sendSMS } from "../lib/sms";
import { recomputeSellerVerification } from "../lib/sellerVerification";

const router = Router();

function baseUrl(): string {
  return process.env.REPLIT_DOMAINS
    ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
    : "http://localhost:80";
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function generateOTP(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function createOTP(userId: number, type: "email" | "phone"): Promise<string> {
  await db
    .update(verificationCodesTable)
    .set({ used: true })
    .where(and(eq(verificationCodesTable.userId, userId), eq(verificationCodesTable.type, type)));

  const code = generateOTP();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await db.insert(verificationCodesTable).values({ userId, type, code, expiresAt });
  return code;
}

/* Strip password hash and add snake_case aliases used by API clients */
function toSafeUser<T extends { passwordHash?: string; phoneVerified?: boolean; emailVerified?: boolean; createdAt?: Date | string | null }>(user: T) {
  const { passwordHash: _, ...rest } = user;
  return {
    ...rest,
    phone_verified: user.phoneVerified ?? false,
    email_verified: user.emailVerified ?? false,
    created_at: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
  };
}

/* ── Login ──────────────────────────────────────────────────── */
router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || user.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (user.status === "suspended") {
    res.status(403).json({ error: "Your account has been suspended. Please contact support." });
    return;
  }
  if (user.status === "banned") {
    res.status(403).json({ error: "Your account has been banned." });
    return;
  }
  if (user.status === "pending") {
    if (!user.emailVerified) {
      res.status(403).json({
        error: "Please verify your email before logging in.",
        code: "EMAIL_UNVERIFIED",
        user_id: user.id,
      });
      return;
    }
    res.status(403).json({
      error: "Your account is pending admin approval. You will be notified once approved.",
      code: "PENDING_APPROVAL",
    });
    return;
  }

  const token = generateToken();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.insert(sessionsTable).values({ userId: user.id, token, expiresAt });

  res.json({ user: toSafeUser(user), token });
});

/* ── Register ───────────────────────────────────────────────── */
router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, name, phone, role = "buyer", business_name } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ error: "Email, password, and name required" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }
  if (role === "seller" && !business_name) {
    res.status(400).json({ error: "Business name is required to register as a seller" });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(409).json({ error: "This email is already registered" });
    return;
  }

  const [user] = await db
    .insert(usersTable)
    .values({ email, passwordHash: hashPassword(password), name, phone, role, status: "pending" })
    .returning();

  await db.insert(walletsTable).values({ userId: user.id });

  if (role === "seller") {
    await db.insert(sellersTable).values({
      userId: user.id,
      businessName: business_name,
      status: "pending",
      documentsStatus: "not_submitted",
    });
  }

  const emailCode = await createOTP(user.id, "email");
  let phoneCode: string | undefined;
  if (phone) {
    phoneCode = await createOTP(user.id, "phone");
  }

  const verifyUrl = `${baseUrl()}/verify-email?user_id=${user.id}&code=${emailCode}`;
  const tmpl = welcomeVerificationEmail({ name, role, verify_url: verifyUrl, otp_code: emailCode });
  sendEmail({ ...tmpl, to: email }).catch(() => {});

  if (phone && phoneCode) {
    sendSMS({
      to: phone,
      body: `NekSell: your phone verification code is ${phoneCode}. It expires in 15 minutes.`,
    }).catch(() => {});
  }

  res.status(201).json({
    user: toSafeUser(user),
    email_otp: emailCode,
    phone_otp: phoneCode,
    message: "Account created. Please verify your email to continue.",
  });
});

/* ── Verify Email ───────────────────────────────────────────── */
router.post("/auth/verify-email", async (req, res): Promise<void> => {
  const { user_id, code } = req.body;
  if (!user_id || !code) {
    res.status(400).json({ error: "user_id and code are required" });
    return;
  }

  const [record] = await db
    .select()
    .from(verificationCodesTable)
    .where(
      and(
        eq(verificationCodesTable.userId, Number(user_id)),
        eq(verificationCodesTable.type, "email"),
        eq(verificationCodesTable.used, false),
        gt(verificationCodesTable.expiresAt, new Date()),
      )
    );

  if (!record || record.code !== String(code)) {
    res.status(400).json({ error: "Invalid or expired verification code" });
    return;
  }

  await db.update(verificationCodesTable).set({ used: true }).where(eq(verificationCodesTable.id, record.id));
  await db.update(usersTable).set({ emailVerified: true }).where(eq(usersTable.id, Number(user_id)));
  await recomputeSellerVerification(Number(user_id));

  res.json({ message: "Email verified successfully. Your account is now pending admin approval." });
});

/* ── Verify Phone ───────────────────────────────────────────── */
router.post("/auth/verify-phone", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { user_id, code } = req.body;
  if (!user_id || !code) {
    res.status(400).json({ error: "user_id and code are required" });
    return;
  }
  if (req.user && req.user.id !== Number(user_id)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const [record] = await db
    .select()
    .from(verificationCodesTable)
    .where(
      and(
        eq(verificationCodesTable.userId, Number(user_id)),
        eq(verificationCodesTable.type, "phone"),
        eq(verificationCodesTable.used, false),
        gt(verificationCodesTable.expiresAt, new Date()),
      )
    );

  if (!record || record.code !== String(code)) {
    res.status(400).json({ error: "Invalid or expired verification code" });
    return;
  }

  await db.update(verificationCodesTable).set({ used: true }).where(eq(verificationCodesTable.id, record.id));
  await db.update(usersTable).set({ phoneVerified: true }).where(eq(usersTable.id, Number(user_id)));
  await recomputeSellerVerification(Number(user_id));

  res.json({ message: "Phone number verified successfully." });
});

/* ── Resend OTP ─────────────────────────────────────────────── */
router.post("/auth/resend-otp", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { user_id, type, channel } = req.body;
  if (!user_id || !["email", "phone"].includes(type)) {
    res.status(400).json({ error: "user_id and type (email|phone) required" });
    return;
  }
  if (req.user && req.user.id !== Number(user_id)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  if (channel !== undefined && !["sms", "whatsapp"].includes(channel)) {
    res.status(400).json({ error: "channel must be sms or whatsapp" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, Number(user_id)));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const code = await createOTP(Number(user_id), type as "email" | "phone");

  if (type === "email") {
    const verifyUrl = `${baseUrl()}/verify-email?user_id=${user.id}&code=${code}`;
    const tmpl = welcomeVerificationEmail({ name: user.name, role: user.role, verify_url: verifyUrl, otp_code: code });
    sendEmail({ ...tmpl, to: user.email, subject: "NekSell — Verify your email" }).catch(() => {});
  } else if (type === "phone" && user.phone) {
    sendSMS({
      to: user.phone,
      channel: channel === "whatsapp" ? "whatsapp" : "sms",
      body: `NekSell: your phone verification code is ${code}. It expires in 15 minutes.`,
    }).catch(() => {});
  }

  res.json({
    message: `A new ${type} verification code has been sent.`,
    ...(process.env.NODE_ENV !== "production" ? { otp_code: code } : {}),
  });
});

/* ── Update phone number (re-triggers phone verification) ────── */
router.put("/auth/phone", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { phone, channel } = req.body as { phone?: string; channel?: string };
  if (!phone) { res.status(400).json({ error: "phone is required" }); return; }
  if (channel !== undefined && !["sms", "whatsapp"].includes(channel)) {
    res.status(400).json({ error: "channel must be sms or whatsapp" });
    return;
  }

  await db.update(usersTable).set({ phone, phoneVerified: false, updatedAt: new Date() }).where(eq(usersTable.id, req.user!.id));
  await recomputeSellerVerification(req.user!.id);

  const code = await createOTP(req.user!.id, "phone");
  sendSMS({
    to: phone,
    channel: channel === "whatsapp" ? "whatsapp" : "sms",
    body: `NekSell: your phone verification code is ${code}. It expires in 15 minutes.`,
  }).catch(() => {});

  res.json({
    message: "Phone number updated. A verification code has been sent.",
    ...(process.env.NODE_ENV !== "production" ? { otp_code: code } : {}),
  });
});

/* ── Me ─────────────────────────────────────────────────────── */
router.get("/auth/me", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  res.json(toSafeUser(req.user!));
});

/* ── Update Profile ─────────────────────────────────────────── */
router.put("/auth/profile", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { name, phone, avatar, cover_image } = req.body as Record<string, string | undefined>;
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone || null;
  if (avatar !== undefined) updates.avatar = avatar || null;
  if (cover_image !== undefined) updates.coverImage = cover_image || null;

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, req.user!.id))
    .returning();

  res.json(toSafeUser(updated));
});

/* ── Logout ─────────────────────────────────────────────────── */
router.post("/auth/logout", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const token = req.headers.authorization!.slice(7);
  await db.delete(sessionsTable).where(eq(sessionsTable.token, token));
  res.json({ message: "Logged out" });
});

export default router;
