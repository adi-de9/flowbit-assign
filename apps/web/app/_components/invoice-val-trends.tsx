import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React from "react";
import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function InvoiceValTrends() {
  // Data for Invoice Volume + Value Trend
  const trendData = [
    { month: "Jan", invoices: 15, value: 2500 },
    { month: "Feb", invoices: 65, value: 5500 },
    { month: "Mar", invoices: 45, value: 4200 },
    { month: "Apr", invoices: 50, value: 4800 },
    { month: "May", invoices: 30, value: 3200 },
    { month: "Jun", invoices: 48, value: 4500 },
    { month: "Jul", invoices: 52, value: 5000 },
    { month: "Aug", invoices: 42, value: 4000 },
    { month: "Sep", invoices: 35, value: 3500 },
    { month: "Oct", invoices: 47, value: 4700 },
    { month: "Nov", invoices: 28, value: 3000 },
    { month: "Dec", invoices: 18, value: 2200 },
  ];

  return (
    <Card className="col-span-1 lg:col-span-1">
      <CardHeader>
        <CardTitle>Invoice Volume + Value Trend</CardTitle>
        <CardDescription>
          Invoice count and total spend over 12 months.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #e0e0e0",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              }}
              formatter={(value, name) => {
                if (name === "value")
                  return [`€ ${value.toLocaleString()}`, "Total Spend"];
                return [value, "Invoice Count"];
              }}
              labelStyle={{ color: "#333", fontWeight: 600 }}
            />

            <Area
              type="monotone"
              dataKey="invoices"
              stroke="none"
              fill="url(#invoicesGradient)"
            />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#8E9AFF"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default InvoiceValTrends;
