import { Router, Request, Response } from "express";
import prisma from "../prisma";
import { Prisma } from "@prisma/client";

const router = Router();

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
