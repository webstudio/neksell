import { pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";

export const uiTranslationsTable = pgTable("ui_translations", {
  id:        serial("id").primaryKey(),
  lang:      text("lang").notNull(),
  key:       text("key").notNull(),
  value:     text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [unique("ui_translations_lang_key").on(t.lang, t.key)]);

export type UiTranslation = typeof uiTranslationsTable.$inferSelect;
