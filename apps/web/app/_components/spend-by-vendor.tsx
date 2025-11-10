import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function SpendByVendor() {
  // Data for Spend by Vendor
  const vendorSpendData = [
    { vendor: "AcmeCorp", spend: 45000 },
    { vendor: "Test Solutions", spend: 38000 },
    { vendor: "PrimeVendors", spend: 28000 },
    { vendor: "DeltaServices", spend: 22000 },
    { vendor: "OmegaLtd", spend: 42000 },
    { vendor: "Omegatd", spend: 18000 },
    { vendor: "OmegaLd", spend: 18000 },
    { vendor: "OmgaLtd", spend: 15000 },
    { vendor: "OmeaLtd", spend: 15000 },
    { vendor: "egaLtd", spend: 15000 },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-gray-200 shadow-lg rounded-xl px-5 py-3">
          <div className="text-[15px] font-semibold mb-1 text-gray-800">
            {label}
          </div>
          <div className="text-sm text-gray-600">
            Vendor Spend:{" "}
            <span className="font-bold text-indigo-700">
              €{" "}
              {payload[0].value.toLocaleString("de-DE", {
                minimumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };
  return (
    <Card className="w-full rounded-2xl shadow-sm border border-gray-100">
      <CardHeader>
        <CardTitle>Spend by Vendor (Top 10)</CardTitle>
        <CardDescription className="text-gray-500 text-sm">
          Vendor spend with cumulative percentage distribution.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={vendorSpendData}
            layout="vertical"
            margin={{ top: 0, right: 0, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#C7D2FE" stopOpacity={1} />
                <stop offset="100%" stopColor="#E0E7FF" stopOpacity={1} />
              </linearGradient>
            </defs>

            <CartesianGrid horizontal={false} stroke="#f5f5f5" />
            <XAxis
              type="number"
              tick={{ fontSize: 12, fill: "#888" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => `€${val / 1000}k`}
            />
            <YAxis
              dataKey="vendor"
              type="category"
              width={100}
              tick={{ fontSize: 10, fill: "#555" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "transparent" }}
            />

            <Bar dataKey="spend" radius={20} barSize={22}>
              {vendorSpendData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === 4 ? "#1B1464" : "url(#barGradient)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default SpendByVendor;
