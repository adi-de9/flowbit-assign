import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function InvoiceByVendors() {
  // Data for Invoices by Vendor
  const invoicesByVendor = [
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 7, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 6, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 5, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 4, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 3, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 2, value: 736.78 },
    { vendor: "Phunix GmbH", date: "19.08.2025", invoices: 1, value: 736.78 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-medium">Invoices by Vendor</CardTitle>
        <CardDescription>
          Top vendors by invoice count and net value.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr className="border-b text-xs">
                <th className="text-left p-2 font-medium text-gray-600">
                  Vendor
                </th>
                <th className="text-left py-2 font-medium text-gray-600">
                  # Invoices
                </th>
                <th className="text-right p-2 font-medium text-gray-600">
                  Net Value
                </th>
              </tr>
            </thead>
            <tbody>
              {invoicesByVendor.map((item, index) => (
                <tr key={index} className="border-b last:border-0">
                  <td className="py-3 px-2">
                    <div className="font-medium">{item.vendor}</div>
                    <div className="text-xs text-gray-500">{item.date}</div>
                  </td>
                  <td className="py-3">{item.invoices}</td>
                  <td className="py-3 text-right font-semibold p-2">
                    € {item.value.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export default InvoiceByVendors;
