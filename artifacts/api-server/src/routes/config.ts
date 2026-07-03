import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, siteConfigTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const logoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `logo-${Date.now()}${ext}`);
  },
});
const logoUpload = multer({
  storage: logoStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    cb(null, allowed.includes(file.mimetype));
  },
});

// GET /api/config/:key — public
router.get("/config/:key", async (req, res) => {
  const { key } = req.params;
  try {
    const [row] = await db
      .select()
      .from(siteConfigTable)
      .where(eq(siteConfigTable.key, key))
      .limit(1);
    res.json({ key, value: row?.value ?? "" });
  } catch (err) {
    req.log.error({ err }, "Failed to get config");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/config — get all config keys (public subset)
router.get("/config", async (req, res) => {
  try {
    const rows = await db.select().from(siteConfigTable);
    const map: Record<string, string> = {};
    rows.forEach((r) => (map[r.key] = r.value));
    res.json(map);
  } catch (err) {
    req.log.error({ err }, "Failed to get config");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /api/admin/config — set config key/value (admin only)
router.put("/admin/config", async (req, res) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const { key, value } = req.body as { key?: string; value?: string };
  if (!key || typeof value !== "string") {
    res.status(400).json({ error: "key and value required" });
    return;
  }
  try {
    await db
      .insert(siteConfigTable)
      .values({ key, value })
      .onConflictDoUpdate({ target: siteConfigTable.key, set: { value, updatedAt: new Date() } });
    res.json({ ok: true, key, value });
  } catch (err) {
    req.log.error({ err }, "Failed to set config");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/admin/config/logo — upload new logo (admin only)
router.post("/admin/config/logo", (req, res, next) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  next();
}, logoUpload.single("logo"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  try {
    const filename = req.file.filename;
    await db
      .insert(siteConfigTable)
      .values({ key: "logo", value: filename })
      .onConflictDoUpdate({ target: siteConfigTable.key, set: { value: filename, updatedAt: new Date() } });
    res.json({ ok: true, filename });
  } catch (err) {
    req.log.error({ err }, "Failed to upload logo");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
