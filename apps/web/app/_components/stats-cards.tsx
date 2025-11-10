import React from "react";
import { StatCard } from "../../src/components/stat-card";

function StatsCard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Spend"
        value="€ 12.679,25"
        change={8.2}
        period="(YTD)"
        trend={true}
      />
      <StatCard
        title="Total Invoices Processed"
        value="64"
        change={8.2}
        trend={true}
      />
      <StatCard
        title="Documents Uploaded"
        value="17"
        change={-8}
        period="This Month"
        trend={true}
      />
      <StatCard
        title="Average Invoice Value"
        value="€ 2.455,00"
        change={8.2}
        trend={true}
      />
    </div>
  );
}

export default StatsCard;
