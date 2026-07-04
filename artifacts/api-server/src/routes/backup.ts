import { Router } from "express";
import { spawn } from "child_process";
import { existsSync, readdirSync, statSync } from "fs";
import path from "path";
import crypto from "crypto";
import archiver from "archiver";
import { requireAuth, requireRole } from "../middlewares/auth";
import type { AuthRequest } from "../middlewares/auth";
import type { Response, NextFunction } from "express";

const router = Router();

const NIX_PG_DUMP = "/nix/store/bgwr5i8jf8jpg75rr53rz3fqv5k8yrwp-postgresql-16.10/bin/pg_dump";
const PG_DUMP = existsSync(NIX_PG_DUMP) ? NIX_PG_DUMP : "pg_dump";
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

const BACKUP_KINDS = ["database", "files", "download"] as const;
type BackupKind = (typeof BACKUP_KINDS)[number];

/** Old backup archives / dumps must never be bundled into a new backup. */
const BACKUP_FILE_PATTERN = /(\.zip|\.sql|\.gz|\.tar|\.tgz|\.rar|\.7z|\.bak|\.dump)$/i;

function isBackupArtifact(filename: string): boolean {
  return BACKUP_FILE_PATTERN.test(filename) || filename.toLowerCase().includes("backup");
}

function listUploadFiles(): string[] {
  if (!existsSync(UPLOADS_DIR)) return [];
  return readdirSync(UPLOADS_DIR).filter((f) => {
    if (isBackupArtifact(f)) return false;
    try {
      return statSync(path.join(UPLOADS_DIR, f)).isFile();
    } catch {
      return false;
    }
  });
}

function timestamp(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    "_",
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
  ].join("");
}

/* ── Short-lived, single-use download tokens (no session token in URLs) ── */

const DL_TOKEN_TTL_MS = 10 * 60 * 1000; // 10 minutes
const dlTokens = new Map<string, { kind: BackupKind; expiresAt: number }>();

function cleanupDlTokens(): void {
  const now = Date.now();
  for (const [t, v] of dlTokens) {
    if (v.expiresAt < now) dlTokens.delete(t);
  }
}

router.post(
  "/admin/backup/link",
  requireAuth,
  requireRole("admin"),
  (req: AuthRequest, res: Response): void => {
    cleanupDlTokens();
    const kind = req.body?.kind as BackupKind | undefined;
    if (!kind || !BACKUP_KINDS.includes(kind)) {
      res.status(400).json({ error: "Invalid backup kind" });
      return;
    }
    const token = crypto.randomBytes(32).toString("hex");
    dlTokens.set(token, { kind, expiresAt: Date.now() + DL_TOKEN_TTL_MS });
    res.json({ token, expiresInMinutes: DL_TOKEN_TTL_MS / 60000 });
  },
);

/** Allows either an admin Bearer session (handled upstream) or a valid single-use download token. */
function makeDownloadAuth(kind: BackupKind) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    const dl = typeof req.query.dl === "string" ? req.query.dl : undefined;
    if (dl) {
      cleanupDlTokens();
      const entry = dlTokens.get(dl);
      if (entry && entry.kind === kind && entry.expiresAt >= Date.now()) {
        dlTokens.delete(dl); // single use
        next();
        return;
      }
      res.status(401).json({ error: "Download link is invalid or expired. Generate a new one from the admin panel." });
      return;
    }
    // Fall back to standard Bearer auth + admin role
    requireAuth(req, res, (err?: unknown) => {
      if (err) {
        next(err);
        return;
      }
      requireRole("admin")(req, res, next);
    });
  };
}

/* ── Backup generation helpers ───────────────────────────────── */

/** Runs pg_dump to completion and returns the dump, or throws if it fails. */
function runPgDump(dbUrl: string, req: AuthRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const proc = spawn(PG_DUMP, ["--no-password", "--format=plain", "--no-owner", "--no-acl", dbUrl]);
    const chunks: Buffer[] = [];
    let stderrText = "";
    proc.stdout.on("data", (c: Buffer) => chunks.push(c));
    proc.stderr.on("data", (c: Buffer) => {
      stderrText += c.toString();
    });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code !== 0) {
        req.log.error({ code, stderr: stderrText }, "pg_dump failed");
        reject(new Error(`pg_dump exited with code ${code}`));
        return;
      }
      resolve(Buffer.concat(chunks));
    });
  });
}

function startZipResponse(res: Response, filename: string, req: AuthRequest) {
  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Cache-Control", "no-store");
  const archive = archiver("zip", { zlib: { level: 6 } });
  archive.on("error", (err: Error) => {
    req.log.error({ err }, "archiver error");
    if (!res.headersSent) res.status(500).json({ error: "Backup failed" });
    else res.end();
  });
  archive.pipe(res);
  return archive;
}

function appendUploads(archive: archiver.Archiver): number {
  const files = listUploadFiles();
  for (const f of files) {
    archive.file(path.join(UPLOADS_DIR, f), { name: `uploads/${f}` });
  }
  return files.length;
}

/* ── Database-only backup (.sql) ─────────────────────────────── */
router.get("/admin/backup/database", makeDownloadAuth("database"), async (req: AuthRequest, res: Response): Promise<void> => {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    res.status(500).json({ error: "DATABASE_URL not set" });
    return;
  }

  let dump: Buffer;
  try {
    dump = await runPgDump(dbUrl, req);
  } catch {
    res.status(500).json({ error: "Database backup failed" });
    return;
  }

  res.setHeader("Content-Type", "application/sql");
  res.setHeader("Content-Disposition", `attachment; filename="neksell_database_${timestamp()}.sql"`);
  res.setHeader("Cache-Control", "no-store");
  res.send(dump);
});

/* ── Files & images only backup (.zip) ───────────────────────── */
router.get("/admin/backup/files", makeDownloadAuth("files"), async (req: AuthRequest, res: Response): Promise<void> => {
  const archive = startZipResponse(res, `neksell_files_${timestamp()}.zip`, req);

  const count = appendUploads(archive);

  archive.append(
    [
      "NekSell Files & Images Backup",
      `Generated: ${new Date().toISOString()}`,
      `Files included: ${count}`,
      "",
      "Contents:",
      "  uploads/  — All uploaded images and files (product photos, logos, etc.)",
      "",
      "Note: old backup archives (.zip/.sql etc.) are automatically excluded.",
      "",
      "To restore: copy the uploads/ folder to artifacts/api-server/public/uploads/",
    ].join("\n"),
    { name: "README.txt" },
  );

  await archive.finalize();
});

/* ── Full backup: database + files (.zip) ────────────────────── */
router.get("/admin/backup/download", makeDownloadAuth("download"), async (req: AuthRequest, res: Response): Promise<void> => {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    res.status(500).json({ error: "DATABASE_URL not set" });
    return;
  }

  // Run pg_dump BEFORE sending any headers so a failure returns a clean 500
  let dump: Buffer;
  try {
    dump = await runPgDump(dbUrl, req);
  } catch {
    res.status(500).json({ error: "Database backup failed" });
    return;
  }

  const archive = startZipResponse(res, `neksell_backup_${timestamp()}.zip`, req);

  archive.append(dump, { name: "database.sql" });

  appendUploads(archive);

  archive.append(
    [
      "NekSell Full Backup",
      `Generated: ${new Date().toISOString()}`,
      "",
      "Contents:",
      "  database.sql  — Full PostgreSQL dump (all tables and data)",
      "  uploads/      — All uploaded images (product photos, logos, etc.)",
      "",
      "Note: old backup archives (.zip/.sql etc.) are automatically excluded",
      "so backups never grow by nesting previous backups.",
      "",
      "To restore:",
      "  1. Create a fresh PostgreSQL database",
      "  2. Run:  psql <connection-string> < database.sql",
      "  3. Copy the uploads/ folder to artifacts/api-server/public/uploads/",
    ].join("\n"),
    { name: "README.txt" },
  );

  await archive.finalize();
});

export default router;
