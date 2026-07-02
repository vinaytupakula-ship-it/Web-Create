import { Router } from "express";
import { db, eventTimingsTable } from "@workspace/db";
import { asc, eq } from "drizzle-orm";

const router = Router();

declare module "express-session" {
  interface SessionData {
    isAdmin: boolean;
  }
}

const DEFAULT_EVENTS = [
  { eventType: "pooja", label: "Morning Pooja", time: "", sortOrder: 0 },
  { eventType: "pooja", label: "Noon Pooja", time: "", sortOrder: 1 },
  { eventType: "pooja", label: "Evening Aarti", time: "", sortOrder: 2 },
  { eventType: "annadanam", label: "Annadanam Starts", time: "", sortOrder: 0 },
  { eventType: "annadanam", label: "Open to All Devotees", time: "", sortOrder: 1 },
  { eventType: "annadanam", label: "Evening Annadanam", time: "", sortOrder: 2 },
  { eventType: "nimarjanam", label: "Final Aarti", time: "", sortOrder: 0 },
  { eventType: "nimarjanam", label: "Shobha Yatra (Procession)", time: "", sortOrder: 1 },
  { eventType: "nimarjanam", label: "Visarjan", time: "", sortOrder: 2 },
];

// GET /api/events — public
router.get("/events", async (req, res) => {
  try {
    let rows = await db
      .select()
      .from(eventTimingsTable)
      .orderBy(asc(eventTimingsTable.eventType), asc(eventTimingsTable.sortOrder));

    if (rows.length === 0) {
      rows = await db.insert(eventTimingsTable).values(DEFAULT_EVENTS).returning();
    }

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch events");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/admin/login
router.post("/admin/login", (req, res) => {
  const { password } = req.body as { password?: string };
  const adminPassword = process.env["ADMIN_PASSWORD"] ?? "jsrfya2026";

  if (!password || password !== adminPassword) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  req.session.isAdmin = true;
  res.json({ ok: true });
});

// POST /api/admin/logout
router.post("/admin/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

// GET /api/admin/me
router.get("/admin/me", (req, res) => {
  res.json({ isAdmin: req.session.isAdmin === true });
});

// PUT /api/admin/events — update timings (admin only)
router.put("/admin/events", async (req, res) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const updates = req.body as Array<{ id: number; time: string }>;

  if (!Array.isArray(updates)) {
    res.status(400).json({ error: "Expected an array of { id, time }" });
    return;
  }

  try {
    for (const update of updates) {
      if (typeof update.id !== "number" || typeof update.time !== "string") continue;
      await db
        .update(eventTimingsTable)
        .set({ time: update.time.trim() })
        .where(eq(eventTimingsTable.id, update.id));
    }

    const rows = await db
      .select()
      .from(eventTimingsTable)
      .orderBy(asc(eventTimingsTable.eventType), asc(eventTimingsTable.sortOrder));

    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Failed to update events");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
