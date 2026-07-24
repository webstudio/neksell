import { Router } from "express";
import { db, blogPostsTable, usersTable } from "@workspace/db";
import { eq, desc, and, sql, ilike, or } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();
const admin = [requireAuth, requireRole("admin")] as const;

type TranslationMap = Record<string, Record<string, string>>;

function mapPost(p: typeof blogPostsTable.$inferSelect, authorName?: string | null, lang?: string) {
  const translations = p.translations as TranslationMap | null | undefined;
  const t = lang && lang !== "en" && translations ? translations[lang] : undefined;
  return {
    id:              p.id,
    slug:            p.slug,
    title:           (t?.title || p.title),
    excerpt:         (t?.excerpt || p.excerpt),
    content:         (t?.content || p.content),
    cover_image:     p.coverImage,
    author_id:       p.authorId,
    author_name:     authorName ?? null,
    status:          p.status,
    seo_title:       p.seoTitle,
    seo_description: p.seoDescription,
    seo_keywords:    p.seoKeywords,
    published_at:    p.publishedAt,
    created_at:      p.createdAt,
    updated_at:      p.updatedAt,
    translations:    p.translations ?? {},
  };
}

/* ── Public: list published posts ── */
router.get("/blog", async (req, res): Promise<void> => {
  const search = String(req.query.search ?? "").trim();
  const limit  = Math.min(parseInt(String(req.query.limit ?? "20"), 10), 100);
  const page   = Math.max(1, parseInt(String(req.query.page ?? "1"), 10));
  const offset = (page - 1) * limit;
  const lang   = typeof req.query.lang === "string" ? req.query.lang : undefined;

  const where = search
    ? and(eq(blogPostsTable.status, "published"), or(ilike(blogPostsTable.title, `%${search}%`), ilike(blogPostsTable.excerpt, `%${search}%`)))
    : eq(blogPostsTable.status, "published");

  const [rows, countRes] = await Promise.all([
    db.select({ post: blogPostsTable, authorName: usersTable.name })
      .from(blogPostsTable)
      .leftJoin(usersTable, eq(blogPostsTable.authorId, usersTable.id))
      .where(where)
      .orderBy(desc(blogPostsTable.publishedAt))
      .limit(limit).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(blogPostsTable).where(where),
  ]);

  res.json({
    posts: rows.map((r) => mapPost(r.post, r.authorName, lang)),
    total: countRes[0]?.count ?? 0,
    page, limit,
  });
});

/* ── Public: single published post by slug ── */
router.get("/blog/:slug", async (req, res): Promise<void> => {
  const lang = typeof req.query.lang === "string" ? req.query.lang : undefined;
  const rows = await db.select({ post: blogPostsTable, authorName: usersTable.name })
    .from(blogPostsTable)
    .leftJoin(usersTable, eq(blogPostsTable.authorId, usersTable.id))
    .where(and(eq(blogPostsTable.slug, req.params.slug as string), eq(blogPostsTable.status, "published")))
    .limit(1);

  if (!rows[0]) { res.status(404).json({ error: "Post not found" }); return; }
  res.json(mapPost(rows[0].post, rows[0].authorName, lang));
});

/* ── Admin: list all posts ── */
router.get("/admin/blog", ...admin, async (req, res): Promise<void> => {
  const search = String(req.query.search ?? "").trim();
  const where = search
    ? or(ilike(blogPostsTable.title, `%${search}%`), ilike(blogPostsTable.excerpt, `%${search}%`))
    : undefined;

  const rows = await db.select({ post: blogPostsTable, authorName: usersTable.name })
    .from(blogPostsTable)
    .leftJoin(usersTable, eq(blogPostsTable.authorId, usersTable.id))
    .where(where)
    .orderBy(desc(blogPostsTable.createdAt));

  res.json(rows.map((r) => mapPost(r.post, r.authorName)));
});

/* ── Admin: create post ── */
router.post("/admin/blog", ...admin, async (req, res): Promise<void> => {
  const { slug, title, excerpt, content, cover_image, status, seo_title, seo_description, seo_keywords } = req.body;
  if (!slug || !title) { res.status(400).json({ error: "slug and title required" }); return; }

  const authorId = (req as any).user?.id ?? null;
  const publishedAt = status === "published" ? new Date() : null;

  const [post] = await db.insert(blogPostsTable).values({
    slug, title, excerpt, content, coverImage: cover_image,
    authorId, status: status ?? "draft",
    seoTitle: seo_title, seoDescription: seo_description, seoKeywords: seo_keywords,
    publishedAt,
  }).returning();

  res.status(201).json(mapPost(post!));
});

/* ── Admin: update post ── */
router.put("/admin/blog/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { slug, title, excerpt, content, cover_image, status, seo_title, seo_description, seo_keywords } = req.body;

  const current = await db.select().from(blogPostsTable).where(eq(blogPostsTable.id, id)).limit(1);
  if (!current[0]) { res.status(404).json({ error: "Post not found" }); return; }

  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (slug !== undefined)            updates.slug            = slug;
  if (title !== undefined)           updates.title           = title;
  if (excerpt !== undefined)         updates.excerpt         = excerpt;
  if (content !== undefined)         updates.content         = content;
  if (cover_image !== undefined)     updates.coverImage      = cover_image;
  if (seo_title !== undefined)       updates.seoTitle        = seo_title;
  if (seo_description !== undefined) updates.seoDescription  = seo_description;
  if (seo_keywords !== undefined)    updates.seoKeywords     = seo_keywords;
  if (status !== undefined) {
    updates.status = status;
    if (status === "published" && !current[0].publishedAt) updates.publishedAt = new Date();
  }

  const [post] = await db.update(blogPostsTable).set(updates).where(eq(blogPostsTable.id, id)).returning();
  res.json(mapPost(post!));
});

/* ── Admin: delete post ── */
router.delete("/admin/blog/:id", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(blogPostsTable).where(eq(blogPostsTable.id, id));
  res.json({ message: "Post deleted" });
});

/* ── Admin: save translations for a blog post ── */
router.patch("/admin/blog/:id/translations", ...admin, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { lang, title, excerpt, content } = req.body as { lang: string; title?: string; excerpt?: string; content?: string };
  if (!lang) { res.status(400).json({ error: "lang required" }); return; }

  const [existing] = await db.select().from(blogPostsTable).where(eq(blogPostsTable.id, id)).limit(1);
  if (!existing) { res.status(404).json({ error: "Post not found" }); return; }

  const translations: Record<string, Record<string, string>> = (existing.translations as Record<string, Record<string, string>> | null) ?? {};
  translations[lang] = {
    ...(translations[lang] ?? {}),
    ...(title !== undefined ? { title } : {}),
    ...(excerpt !== undefined ? { excerpt } : {}),
    ...(content !== undefined ? { content } : {}),
  };

  await db.update(blogPostsTable).set({ translations }).where(eq(blogPostsTable.id, id));
  res.json({ ok: true });
});

export default router;
