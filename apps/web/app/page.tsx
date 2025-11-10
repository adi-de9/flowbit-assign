"use client";
import SpendByVendor from "./_components/spend-by-vendor";
import InvoiceValTrends from "./_components/invoice-val-trends";
import SpendByCategy from "./_components/spend-by-categy";
import CashOutflowForecast from "./_components/cash-outflow-forecast";
import InvoiceByVendors from "./_components/invoice-by-vendors";
import StatsCard from "./_components/stats-cards";
import { useGetData } from "@/hooks/use-get-data";

export default function DashboardPage() {
  const { data, loading, error } = useGetData([
    "http://locathost:4000/api/stats",
    "http://locathost:4000/api/invoice-trends",
  ]);

  if (loading) return <p className="text-gray-500">Loading data...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;
  console.log(data);

  return (
    <main className="p-6 space-y-6">
      {/* Stats Grid */}
      <StatsCard />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoice Volume + Value Trend */}
        <InvoiceValTrends />
        {/* Spend by Vendor */}
        <SpendByVendor />
      </div>
      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spend by Category */}
        <SpendByCategy />
        {/* Cash Outflow Forecast */}
        <CashOutflowForecast />
        {/* Invoices by Vendor */}
        <InvoiceByVendors />
      </div>
    </main>
  );
}
