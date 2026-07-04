import { Storage } from "@google-cloud/storage";
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
const BACKUP_PREFIX = "backups/db";
const KEEP_LAST = 10;

const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token",
      },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

function getPrivateDir(): { bucketName: string; basePath: string } {
  const dir = process.env.PRIVATE_OBJECT_DIR;
  if (!dir) {
    throw new Error(
      "PRIVATE_OBJECT_DIR is not set. Provision Object Storage first."
    );
  }
  const parts = dir.replace(/^\/+/, "").split("/");
  const bucketName = parts[0];
  const basePath = parts.slice(1).join("/");
  if (!bucketName) {
    throw new Error(`Cannot parse bucket from PRIVATE_OBJECT_DIR: ${dir}`);
  }
  return { bucketName, basePath };
}

function backupObjectPrefix(): { bucketName: string; prefix: string } {
  const { bucketName, basePath } = getPrivateDir();
  const prefix = basePath ? `${basePath}/${BACKUP_PREFIX}` : BACKUP_PREFIX;
  return { bucketName, prefix };
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

async function runPgDump(outFile: string): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set.");
  }
  // Custom format (-Fc): compressed, restorable table-by-table with pg_restore.
  // Exclude the stripe schema: it is managed and re-synced by stripe-replit-sync
  // on server startup, and its foreign-data setup does not restore cleanly.
  const args = [
    "--format=custom",
    "--no-owner",
    "--no-privileges",
    "--exclude-schema=stripe",
    `--file=${outFile}`,
    databaseUrl,
  ];
  await new Promise<void>((resolve, reject) => {
    const child = spawn("pg_dump", args, { stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", (err) => reject(new Error(`Failed to run pg_dump: ${err.message}`)));
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`pg_dump exited with code ${code}`));
    });
  });
}

async function listBackups(): Promise<void> {
  const { bucketName, prefix } = backupObjectPrefix();
  const [files] = await storage.bucket(bucketName).getFiles({ prefix: `${prefix}/` });
  if (files.length === 0) {
    console.log("No database backups found in Object Storage.");
    return;
  }
  const sorted = files
    .slice()
    .sort((a, b) => (a.name < b.name ? 1 : -1));
  console.log(`Database backups in Object Storage (${sorted.length}):`);
  for (const f of sorted) {
    const size = Number(f.metadata.size ?? 0);
    console.log(`  ${f.name.slice(prefix.length + 1)}  ${formatBytes(size)}  ${f.metadata.timeCreated ?? ""}`);
  }
  console.log(
    `\nRestore: download a dump from the Object Storage pane (path .private/${BACKUP_PREFIX}/), then run:` +
      `\n  pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" <file>`
  );
}

async function pruneOldBackups(): Promise<void> {
  const { bucketName, prefix } = backupObjectPrefix();
  const [files] = await storage.bucket(bucketName).getFiles({ prefix: `${prefix}/` });
  const sorted = files.slice().sort((a, b) => (a.name < b.name ? 1 : -1));
  const toDelete = sorted.slice(KEEP_LAST);
  for (const f of toDelete) {
    await f.delete();
    console.log(`Pruned old backup: ${f.name.slice(prefix.length + 1)}`);
  }
}

async function createBackup(): Promise<void> {
  const { bucketName, prefix } = backupObjectPrefix();
  const timestamp = new Date()
    .toISOString()
    .replace(/[:]/g, "-")
    .replace(/\..+$/, "Z");
  const fileName = `neksell-db-${timestamp}.dump`;

  const tempDir = await mkdtemp(join(tmpdir(), "neksell-backup-"));
  const localPath = join(tempDir, fileName);
  try {
    console.log("Running pg_dump (custom format, stripe schema excluded)...");
    await runPgDump(localPath);
    const { size } = await stat(localPath);
    console.log(`Dump created: ${fileName} (${formatBytes(size)})`);

    const objectName = `${prefix}/${fileName}`;
    console.log(`Uploading to Object Storage: ${objectName}`);
    await new Promise<void>((resolve, reject) => {
      createReadStream(localPath)
        .pipe(
          storage
            .bucket(bucketName)
            .file(objectName)
            .createWriteStream({
              resumable: size > 16 * 1024 * 1024,
              contentType: "application/octet-stream",
            })
        )
        .on("finish", () => resolve())
        .on("error", reject);
    });
    console.log("Upload complete.");

    await pruneOldBackups();

    console.log(
      `\nDone. Backup stored durably in Object Storage (keeping the ${KEEP_LAST} most recent).` +
        `\nList backups: pnpm --filter @workspace/scripts run backup-db -- --list`
    );
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--list")) {
    await listBackups();
  } else {
    await createBackup();
  }
}

main().catch((err) => {
  console.error(`Backup failed: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
