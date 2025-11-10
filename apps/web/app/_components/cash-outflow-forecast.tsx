import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function CashOutflowForecast() {
  // Data for Cash Outflow Forecast
  const cashOutflowData = [
    { range: "0-7 days", amount: 45000 },
    { range: "8-30 days", amount: 30000 },
    { range: "31-60 days", amount: 15000 },
    { range: "60+ days", amount: 80000 },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-medium">Cash Outflow Forecast</CardTitle>
        <CardDescription>
          Expected payment obligations grouped by due date ranges.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ResponsiveContainer width="100%" height={317}>
          <BarChart data={cashOutflowData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="range" stroke="#888" fontSize={11} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip />
            <Bar dataKey="amount" fill="#312E81" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default CashOutflowForecast;
