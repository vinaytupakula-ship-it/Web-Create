import { Router } from "express";
import { db, donationsTable } from "@workspace/db";
import { desc, eq, sum, count } from "drizzle-orm";

const router = Router();

router.get("/donations/stats", async (req, res) => {
  try {
    const [statsRow] = await db
      .select({
        totalAmount: sum(donationsTable.amount),
        totalCount: count(donationsTable.id),
      })
      .from(donationsTable);

    const [topDonorRow] = await db
      .select({ name: donationsTable.name })
      .from(donationsTable)
      .orderBy(desc(donationsTable.amount))
      .limit(1);

    res.json({
      totalAmount: Number(statsRow?.totalAmount ?? 0),
      totalCount: Number(statsRow?.totalCount ?? 0),
      topDonor: topDonorRow?.name ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch donation stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/donations", async (req, res) => {
  try {
    const donations = await db
      .select()
      .from(donationsTable)
      .orderBy(desc(donationsTable.amount));

    res.json(
      donations.map((d) => ({
        id: d.id,
        name: d.name,
        amount: Number(d.amount),
        message: d.message ?? null,
        status: d.status,
        createdAt: d.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to fetch donations");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/donations", async (req, res) => {
  try {
    const { name, amount, message } = req.body as {
      name?: unknown;
      amount?: unknown;
      message?: unknown;
    };

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      res.status(400).json({ error: "Name is required" });
      return;
    }

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount < 1) {
      res.status(400).json({ error: "Amount must be at least 1" });
      return;
    }

    const messageStr =
      typeof message === "string" && message.trim().length > 0
        ? message.trim()
        : null;

    const [donation] = await db
      .insert(donationsTable)
      .values({
        name: name.trim(),
        amount: parsedAmount.toString(),
        message: messageStr,
        status: "pending",
      })
      .returning();

    res.status(201).json({
      id: donation.id,
      name: donation.name,
      amount: Number(donation.amount),
      message: donation.message ?? null,
      status: donation.status,
      createdAt: donation.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create donation");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/donations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid donation ID" });
      return;
    }

    const [donation] = await db
      .select()
      .from(donationsTable)
      .where(eq(donationsTable.id, id))
      .limit(1);

    if (!donation) {
      res.status(404).json({ error: "Donation not found" });
      return;
    }

    res.json({
      id: donation.id,
      name: donation.name,
      amount: Number(donation.amount),
      message: donation.message ?? null,
      status: donation.status,
      createdAt: donation.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch donation");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin: approve or reject a donation
router.put("/admin/donations/:id/status", async (req, res) => {
  if (!req.session.isAdmin) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const { status } = req.body as { status?: string };
  if (status !== "approved" && status !== "rejected") {
    res.status(400).json({ error: "status must be approved or rejected" });
    return;
  }

  try {
    const [updated] = await db
      .update(donationsTable)
      .set({ status })
      .where(eq(donationsTable.id, id))
      .returning();

    if (!updated) { res.status(404).json({ error: "Not found" }); return; }

    res.json({
      id: updated.id,
      name: updated.name,
      amount: Number(updated.amount),
      status: updated.status,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update donation status");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
