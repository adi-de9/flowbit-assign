import { Router, Request, Response } from "express";
import prisma from "../prisma";
import { Prisma } from "@prisma/client";

const router = Router();

// Handle BigInt safely for JSON
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

// Helper: Convert BigInt  number for any query result
function normalizeRow<T extends Record<string, any>>(row: T): T {
  const converted: Record<string, any> = {};
  for (const key in row) {
    const val = row[key];
    converted[key] = typeof val === "bigint" ? Number(val) : val;
  }
  return converted as T;
}

//  /stats
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const totalSpend = await prisma.invoice.aggregate({
      _sum: { invoiceTotal: true },
    });
    const totalInvoices = await prisma.invoice.count();
    const avgValue = await prisma.invoice.aggregate({
      _avg: { invoiceTotal: true },
    });

    res.json({
      totalSpend: Number(totalSpend._sum.invoiceTotal ?? 0),
      totalInvoices,
      documentsUploaded: totalInvoices,
      avgValue: Number(avgValue._avg.invoiceTotal ?? 0),
    });
  } catch (error) {
    console.error("❌ /stats:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// /invoice-trends
router.get("/invoice-trends", async (req: Request, res: Response) => {
  try {
    const result = await prisma.$queryRawUnsafe(`
      SELECT DATE_TRUNC('month', "invoiceDate") AS month,
             COUNT(*) AS count,
             SUM("invoiceTotal") AS spend
      FROM "Invoice"
      GROUP BY month
      ORDER BY month;
    `);
    const safe = (result as any[]).map(normalizeRow);
    res.json(safe);
  } catch (error) {
    console.error("❌ /invoice-trends:", error);
    res.status(500).json({ error: "Failed to fetch invoice trends" });
  }
});

// /vendors/top10
router.get("/vendors/top10", async (req: Request, res: Response) => {
  try {
    const result = await prisma.$queryRawUnsafe(`
      SELECT v."name", SUM(i."invoiceTotal") AS "totalSpend"
      FROM "Vendor" v
      JOIN "Invoice" i ON v."vendorId" = i."vendorId"
      GROUP BY v."name"
      ORDER BY "totalSpend" DESC
      LIMIT 10;
    `);
    const safe = (result as any[]).map(normalizeRow);
    res.json(safe);
  } catch (error) {
    console.error("❌ /vendors/top10:", error);
    res.status(500).json({ error: "Failed to fetch top vendors" });
  }
});

// /category-spend
router.get("/category-spend", async (req: Request, res: Response) => {
  try {
    const result = await prisma.$queryRawUnsafe(`
      SELECT COALESCE(li."sachkonto", 'Uncategorized') AS category,
             SUM(li."totalPrice") AS "totalSpend"
      FROM "LineItem" li
      GROUP BY category
      ORDER BY "totalSpend" DESC;
    `);
    const safe = (result as any[]).map(normalizeRow);
    res.json(safe);
  } catch (error) {
    console.error("❌ /category-spend:", error);
    res.status(500).json({ error: "Failed to fetch category spend" });
  }
});

/* =======================================================
   Endpoint: /cash-outflow
   Method:   GET
   Description: Returns expected cash outflow by date range
======================================================= */
router.get("/cash-outflow", async (req: Request, res: Response) => {
  try {
    const result = await prisma.$queryRawUnsafe(`
      SELECT COALESCE(p."dueDate", i."invoiceDate")::date AS "date",
             SUM(i."invoiceTotal") AS "expectedOutflow"
      FROM "Invoice" i
      LEFT JOIN "Payment" p ON i."invoiceUuid" = p."invoiceUuid"
      WHERE i."status" IS DISTINCT FROM 'paid'
      GROUP BY "date"
      ORDER BY "date";
    `);
    const safe = (result as any[]).map(normalizeRow);
    res.json(safe);
  } catch (error) {
    console.error("❌ /cash-outflow:", error);
    res.status(500).json({ error: "Failed to fetch cash outflow" });
  }
});

/* =======================================================
   Endpoint: /invoices
   Method:   GET
   Description: Returns list of invoices with filters/search
======================================================= */
router.get("/invoices", async (req: Request, res: Response) => {
  try {
    const search = String(req.query.search || "").trim();
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 25);
    const skip = (page - 1) * limit;

    // ✅ Use Prisma.QueryMode enum properly
    const where: Prisma.InvoiceWhereInput | undefined = search
      ? {
          OR: [
            {
              invoiceNumber: {
                contains: search,
                mode: Prisma.QueryMode.insensitive,
              },
            },
            {
              vendor: {
                name: {
                  contains: search,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            },
            {
              customer: {
                name: {
                  contains: search,
                  mode: Prisma.QueryMode.insensitive,
                },
              },
            },
          ],
        }
      : undefined;

    const [items, total] = await Promise.all([
      prisma.invoice.findMany({
        where,
        include: { vendor: true, customer: true },
        orderBy: { invoiceDate: "desc" },
        skip,
        take: limit,
      }),
      prisma.invoice.count({ where }),
    ]);

    res.json({ page, limit, total, items });
  } catch (error) {
    console.error("❌ /invoices:", error);
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

export default router;
