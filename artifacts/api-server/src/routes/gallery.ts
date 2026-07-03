import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db, galleryItemsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router = Router();

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm"];
    cb(null, allowed.includes(file.mimetype));
  },
});

// GET /api/gallery — public list
router.get("/gallery", async (req, res) => {
  try {
    const items = await db
      .select()
      .from(galleryItemsTable)
      .orderBy(desc(galleryItemsTable.createdAt));
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch gallery");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/admin/gallery/upload — admin only
router.post("/admin/gallery/upload", (req, res, next) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  next();
}, upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  try {
    const [item] = await db
      .insert(galleryItemsTable)
      .values({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      })
      .returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to save gallery item");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/admin/gallery/:id — admin only
router.delete("/admin/gallery/:id", async (req, res) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const [item] = await db.select().from(galleryItemsTable).where(eq(galleryItemsTable.id, id)).limit(1);
    if (!item) { res.status(404).json({ error: "Not found" }); return; }

    const filePath = path.join(uploadsDir, item.filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await db.delete(galleryItemsTable).where(eq(galleryItemsTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete gallery item");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
