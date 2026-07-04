import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import path from "path";
import { objectStorageClient } from "../lib/objectStorage";
import { requireAuth, requireRole, type AuthRequest } from "../middlewares/auth";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/x-icon"];
const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/x-icon": ".ico",
};

/* Use memory storage — no local disk involved */
const memStorage = multer.memoryStorage();

const uploadAdmin = multer({
  storage: memStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED_TYPES.includes(file.mimetype)),
});

const uploadProfile = multer({
  storage: memStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, ALLOWED_TYPES.includes(file.mimetype)),
});

async function uploadBufferToGCS(
  buffer: Buffer,
  mimetype: string,
): Promise<string> {
  const privateDir = process.env.PRIVATE_OBJECT_DIR;
  if (!privateDir) throw new Error("PRIVATE_OBJECT_DIR not set");

  const ext = EXT_MAP[mimetype] ?? path.extname(mimetype) ?? ".bin";
  const objectId = `${randomUUID()}${ext}`;

  /* PRIVATE_OBJECT_DIR is like /bucket-name/.private — parse bucket + dir prefix */
  const withoutLeadingSlash = privateDir.replace(/^\//, "");
  const slashIdx = withoutLeadingSlash.indexOf("/");
  const bucketName = slashIdx === -1 ? withoutLeadingSlash : withoutLeadingSlash.slice(0, slashIdx);
  const dirPrefix = slashIdx === -1 ? "" : withoutLeadingSlash.slice(slashIdx + 1);
  const objectName = dirPrefix ? `${dirPrefix}/uploads/${objectId}` : `uploads/${objectId}`;

  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);

  await file.save(buffer, {
    contentType: mimetype,
    resumable: false,
  });

  /* Return a path that /api/storage/objects/* can serve */
  const entityId = dirPrefix ? objectName.slice(dirPrefix.length + 1) : objectName;
  return `/api/storage/objects/${entityId}`;
}

const router = Router();

/* Product / admin image upload — admin/seller only */
router.post(
  "/upload/image",
  requireAuth,
  requireRole("admin", "seller"),
  uploadAdmin.single("file"),
  async (req: AuthRequest, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded or unsupported file type" });
      return;
    }
    try {
      const url = await uploadBufferToGCS(req.file.buffer, req.file.mimetype);
      res.json({ url });
    } catch (err) {
      req.log.error({ err }, "GCS upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  },
);

/* Profile image upload — any authenticated user (avatar + cover) */
router.post(
  "/upload/profile-image",
  requireAuth,
  uploadProfile.single("file"),
  async (req: AuthRequest, res): Promise<void> => {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded or unsupported file type" });
      return;
    }
    try {
      const url = await uploadBufferToGCS(req.file.buffer, req.file.mimetype);
      res.json({ url });
    } catch (err) {
      req.log.error({ err }, "GCS upload failed");
      res.status(500).json({ error: "Upload failed" });
    }
  },
);

export default router;
