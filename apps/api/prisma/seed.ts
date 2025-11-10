import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

interface JSONDate {
  $date: string;
}
interface JSONNumberLong {
  $numberLong: string;
}

function safeDate(value?: string | JSONDate | null): Date | null {
  if (!value) return null;
  if (typeof value === "object" && "$date" in value)
    return new Date(value.$date);
  const d = new Date(value as string);
  return isNaN(d.getTime()) ? null : d;
}

function safeNumber(value: any): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return isNaN(n) ? null : n;
}

async function seed() {
  const raw = fs.readFileSync(path.join(__dirname, "./test.json"), "utf-8");

  const data = JSON.parse(raw);

  for (const doc of data) {
    const docId = doc._id as string;
    const fileName = doc.name;
    const filePath = doc.filePath;
    const createdAt = safeDate(doc.createdAt);
    const updatedAt = safeDate(doc.updatedAt);

    // 1️⃣ File
    const file = await prisma.file.upsert({
      where: { documentId: docId },
      update: {},
      create: {
        documentId: docId,
        originalFileName: fileName,
        filePath: filePath,
        status: doc.status,
        createdAt,
        updatedAt,
        analyticsId: doc.analyticsId,
        isValidatedByHuman: doc.isValidatedByHuman || false,
      },
    });

    const llm = doc.extractedData?.llmData ?? {};
    const invoiceData = llm.invoice?.value ?? {};
    const vendorData = llm.vendor?.value ?? {};
    const customerData = llm.customer?.value ?? {};
    const paymentData = llm.payment?.value ?? {};
    const summaryData = llm.summary?.value ?? {};
    const lineItemsData = llm.lineItems?.value?.items?.value ?? [];

    // 2️⃣ Vendor
    let vendor = null;
    if (vendorData.vendorName?.value) {
      vendor = await prisma.vendor.upsert({
        where: {
          vendorPartyNumber:
            vendorData.vendorPartyNumber?.value || vendorData.vendorName.value,
        },
        update: {
          name: vendorData.vendorName.value,
          address: vendorData.vendorAddress?.value || null,
          taxId: vendorData.vendorTaxId?.value || null,
        },
        create: {
          name: vendorData.vendorName.value,
          vendorPartyNumber:
            vendorData.vendorPartyNumber?.value || vendorData.vendorName.value,
          address: vendorData.vendorAddress?.value || null,
          taxId: vendorData.vendorTaxId?.value || null,
        },
      });
    }

    // 3️⃣ Customer
    let customer = null;
    if (customerData.customerName?.value) {
      customer = await prisma.customer.upsert({
        where: { name: customerData.customerName.value },
        update: { address: customerData.customerAddress?.value || null },
        create: {
          name: customerData.customerName.value,
          address: customerData.customerAddress?.value || null,
        },
      });
    }

    // 4️⃣ Invoice
    const invoice = await prisma.invoice.upsert({
      where: { documentId: file.documentId },
      update: {
        invoiceNumber: invoiceData.invoiceId?.value || null,
        invoiceDate: safeDate(invoiceData.invoiceDate?.value),
        deliveryDate: safeDate(invoiceData.deliveryDate?.value),
        vendorId: vendor?.vendorId,
        customerId: customer?.customerId,
        subTotal: safeNumber(summaryData.subTotal?.value) ?? 0,
        totalTax: safeNumber(summaryData.totalTax?.value) ?? 0,
        invoiceTotal: safeNumber(summaryData.invoiceTotal?.value) ?? 0,
        validated: true,
        status: doc.validatedData?.status || "validated",
      },
      create: {
        documentId: file.documentId,
        invoiceNumber: invoiceData.invoiceId?.value || null,
        invoiceDate: safeDate(invoiceData.invoiceDate?.value),
        deliveryDate: safeDate(invoiceData.deliveryDate?.value),
        vendorId: vendor?.vendorId,
        customerId: customer?.customerId,
        subTotal: safeNumber(summaryData.subTotal?.value) ?? 0,
        totalTax: safeNumber(summaryData.totalTax?.value) ?? 0,
        invoiceTotal: safeNumber(summaryData.invoiceTotal?.value) ?? 0,
        validated: true,
        status: doc.validatedData?.status || "validated",
      },
    });

    // 5️⃣ Payment
    if (paymentData) {
      await prisma.payment.create({
        data: {
          invoiceUuid: invoice.invoiceUuid,
          bankAccountNumber: paymentData.bankAccountNumber?.value || null,
          bic: paymentData.BIC?.value || null,
          accountName: paymentData.accountName?.value || null,
          dueDate: safeDate(paymentData.dueDate?.value),
          paymentTerms: paymentData.paymentTerms?.value || null,
          netDays: safeNumber(paymentData.netDays?.value),
          discountPercentage: safeNumber(paymentData.discountPercentage?.value),
          discountDays: safeNumber(paymentData.discountDays?.value),
          discountDueDate: safeDate(paymentData.discountDueDate?.value),
          discountedTotal: safeNumber(paymentData.discountedTotal?.value),
        },
      });
    }

    // 6️⃣ Line Items
    if (Array.isArray(lineItemsData) && lineItemsData.length > 0) {
      for (const item of lineItemsData) {
        await prisma.lineItem.create({
          data: {
            invoiceUuid: invoice.invoiceUuid,
            srNo: item.srNo?.value || null,
            description: item.description?.value || null,
            quantity: safeNumber(item.quantity?.value),
            unitPrice: safeNumber(item.unitPrice?.value),
            totalPrice: safeNumber(item.totalPrice?.value),
            sachkonto:
              item.Sachkonto?.value != null
                ? String(item.Sachkonto.value)
                : null,
            buschluessel:
              item.BUSchluessel?.value != null
                ? String(item.BUSchluessel.value)
                : null,
          },
        });
      }
    }

    console.log(`✅ Seeded invoice ${invoice.invoiceNumber} (${docId})`);
  }

  console.log("🎉 All data seeded successfully!");
}

seed()
  .catch((err) => {
    console.error("❌ Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
