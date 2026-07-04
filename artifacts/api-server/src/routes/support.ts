import { Router } from "express";
import { db, supportTicketsTable, ticketMessagesTable, usersTable } from "@workspace/db";
import { eq, asc, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router = Router();

/* ── Helpers ─────────────────────────────────────────────────── */
function mapTicket(
  t: typeof supportTicketsTable.$inferSelect,
  user?: { id: number; name: string; email: string; role: string } | null,
  msgCount?: number,
) {
  return {
    id: t.id,
    user_id: t.userId,
    subject: t.subject,
    message: t.message,
    status: t.status,
    priority: t.priority,
    category: t.category,
    admin_reply: t.adminReply ?? null,
    replied_at: t.repliedAt ?? null,
    sender_role: t.senderRole,
    recipient_type: t.recipientType,
    broadcast_to: t.broadcastTo ?? null,
    created_at: t.createdAt,
    updated_at: t.updatedAt,
    message_count: msgCount ?? 0,
    ...(user !== undefined ? { user } : {}),
  };
}

function mapMessage(m: typeof ticketMessagesTable.$inferSelect) {
  return {
    id: m.id,
    ticket_id: m.ticketId,
    user_id: m.userId,
    sender_role: m.senderRole,
    sender_name: m.senderName,
    message: m.message,
    created_at: m.createdAt,
  };
}

async function canAccessTicket(ticketId: number, userId: number, role: string) {
  const [ticket] = await db.select().from(supportTicketsTable).where(eq(supportTicketsTable.id, ticketId));
  if (!ticket) return null;
  if (role === "admin") return ticket;
  if (ticket.userId === userId) return ticket;
  return null;
}

/* ── List tickets ─────────────────────────────────────────────── */
router.get("/support/tickets", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const isAdmin = req.user!.role === "admin";
  const rows = await db
    .select({ ticket: supportTicketsTable, user: { id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role } })
    .from(supportTicketsTable)
    .leftJoin(usersTable, eq(supportTicketsTable.userId, usersTable.id))
    .where(isAdmin ? undefined : eq(supportTicketsTable.userId, req.user!.id))
    .orderBy(desc(supportTicketsTable.updatedAt));

  /* Attach message counts */
  const ticketIds = rows.map((r) => r.ticket.id);
  const allMsgs = ticketIds.length
    ? await db.select({ ticketId: ticketMessagesTable.ticketId }).from(ticketMessagesTable)
        .where(eq(ticketMessagesTable.ticketId, ticketIds[0])) // simplified — count per ticket below
    : [];
  // Count per ticket efficiently
  const countMap: Record<number, number> = {};
  if (ticketIds.length) {
    const msgs = await db.select().from(ticketMessagesTable);
    msgs.forEach((m) => { if (m.ticketId) countMap[m.ticketId] = (countMap[m.ticketId] ?? 0) + 1; });
  }
  void allMsgs;

  res.json(rows.map(({ ticket, user }) => mapTicket(ticket, user, countMap[ticket.id] ?? 0)));
});

/* ── Get single ticket ───────────────────────────────────────── */
router.get("/support/tickets/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = Number(req.params.id);
  const ticket = await canAccessTicket(id, req.user!.id, req.user!.role);
  if (!ticket) { res.status(404).json({ error: "Ticket not found" }); return; }

  const [userRow] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role })
    .from(usersTable).where(eq(usersTable.id, ticket.userId!));

  res.json(mapTicket(ticket, userRow ?? null));
});

/* ── List messages in a ticket thread ────────────────────────── */
router.get("/support/tickets/:id/messages", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = Number(req.params.id);
  const ticket = await canAccessTicket(id, req.user!.id, req.user!.role);
  if (!ticket) { res.status(403).json({ error: "Forbidden" }); return; }

  const msgs = await db.select().from(ticketMessagesTable)
    .where(eq(ticketMessagesTable.ticketId, id))
    .orderBy(asc(ticketMessagesTable.createdAt));

  res.json(msgs.map(mapMessage));
});

/* ── Post a message to a ticket thread ───────────────────────── */
router.post("/support/tickets/:id/messages", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const ticketId = Number(req.params.id);
  const ticket = await canAccessTicket(ticketId, req.user!.id, req.user!.role);
  if (!ticket) { res.status(403).json({ error: "Forbidden" }); return; }

  const { message } = req.body;
  if (!message?.trim()) { res.status(400).json({ error: "Message required" }); return; }

  const user = req.user!;
  const [msg] = await db.insert(ticketMessagesTable).values({
    ticketId,
    userId: user.id,
    senderRole: user.role,
    senderName: user.name,
    message: message.trim(),
  }).returning();

  /* Update ticket: mark in_progress if admin is replying to an open ticket */
  const updates: Partial<typeof supportTicketsTable.$inferInsert> = { updatedAt: new Date() };
  if (user.role === "admin" && ticket.status === "open") updates.status = "in_progress";
  /* Store last admin reply in legacy field for list-view badge */
  if (user.role === "admin") { updates.adminReply = message.trim(); updates.repliedAt = new Date(); }
  await db.update(supportTicketsTable).set(updates).where(eq(supportTicketsTable.id, ticketId));

  res.status(201).json(mapMessage(msg));
});

/* ── Create ticket (any user) ────────────────────────────────── */
router.post("/support/tickets", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { subject, message, priority = "medium", category = "general" } = req.body;
  if (!subject || !message) { res.status(400).json({ error: "Subject and message required" }); return; }

  const user = req.user!;
  const [ticket] = await db.insert(supportTicketsTable)
    .values({ userId: user.id, subject, message, priority, category, senderRole: user.role })
    .returning();

  /* Create first message in thread */
  await db.insert(ticketMessagesTable).values({
    ticketId: ticket.id,
    userId: user.id,
    senderRole: user.role,
    senderName: user.name,
    message: message.trim(),
  });

  res.status(201).json(mapTicket(ticket));
});

/* ── Admin creates ticket for a specific customer ────────────── */
router.post("/support/admin/tickets", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.user!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  const { user_id, subject, message, priority = "medium", category = "general" } = req.body;
  if (!user_id || !subject || !message) { res.status(400).json({ error: "user_id, subject, and message are required" }); return; }

  const [target] = await db.select().from(usersTable).where(eq(usersTable.id, Number(user_id)));
  if (!target) { res.status(404).json({ error: "User not found" }); return; }

  const [ticket] = await db.insert(supportTicketsTable)
    .values({ userId: Number(user_id), subject, message, priority, category, senderRole: "admin", adminReply: null })
    .returning();

  await db.insert(ticketMessagesTable).values({
    ticketId: ticket.id,
    userId: req.user!.id,
    senderRole: "admin",
    senderName: req.user!.name,
    message: message.trim(),
  });

  res.status(201).json(mapTicket(ticket, { id: target.id, name: target.name, email: target.email, role: target.role }));
});

/* ── Update ticket status (admin or owner) ───────────────────── */
router.patch("/support/tickets/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const id = Number(req.params.id);
  const isAdmin = req.user!.role === "admin";
  const { status, admin_reply } = req.body;

  const ticket = await canAccessTicket(id, req.user!.id, req.user!.role);
  if (!ticket) { res.status(403).json({ error: "Forbidden" }); return; }

  const updates: Partial<typeof supportTicketsTable.$inferInsert> = { updatedAt: new Date() };
  if (status) updates.status = status;
  /* Legacy admin_reply field — only for backwards compat */
  if (admin_reply !== undefined && isAdmin) {
    updates.adminReply = admin_reply;
    updates.repliedAt = new Date();
    if (!updates.status) updates.status = "in_progress";
  }

  const [updated] = await db.update(supportTicketsTable).set(updates)
    .where(eq(supportTicketsTable.id, id)).returning();

  res.json(mapTicket(updated));
});

/* ── Delete ticket (admin only) ──────────────────────────────── */
router.delete("/support/tickets/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.user!.role !== "admin") { res.status(403).json({ error: "Forbidden" }); return; }
  await db.delete(ticketMessagesTable).where(eq(ticketMessagesTable.ticketId, Number(req.params.id)));
  await db.delete(supportTicketsTable).where(eq(supportTicketsTable.id, Number(req.params.id)));
  res.json({ success: true });
});

export default router;
