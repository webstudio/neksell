import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { supportTicketsTable } from "./support";
import { usersTable } from "./users";

export const ticketMessagesTable = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull().references(() => supportTicketsTable.id),
  userId: integer("user_id").references(() => usersTable.id),
  senderRole: text("sender_role").notNull(),
  senderName: text("sender_name"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type TicketMessage = typeof ticketMessagesTable.$inferSelect;
