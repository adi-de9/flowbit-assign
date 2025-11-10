import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp } from "lucide-react";
import Image from "next/image";

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  period?: string;
  trend?: boolean;
  icon?: any;
}

export const StatCard = ({
  title,
  value,
  change,
  period,
  trend,
  icon: Icon,
}: StatCardProps) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-gray-500">
        {title}
      </CardTitle>
      <span className="text-xs text-gray-400">{period}</span>
    </CardHeader>
    <CardContent>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div
            className={`flex items-center text-xs ${change >= 0 ? "text-green-600" : "text-red-600"}`}
          >
            {change >= 0 ? "+" : ""}
            {change}
            <span className="text-[#8598B3] pl-1">from last month</span>
          </div>
        </div>
        {trend && (
          <div className="w-16 h-8">
            {change >= 0 ? (
              <Image
                src={"trendUp.svg"}
                alt="trending up"
                height={100}
                width={100}
              />
            ) : (
              <Image
                src={"trendDN.svg"}
                alt="trending up"
                height={100}
                width={100}
              />
            )}
          </div>
        )}
      </div>
    </CardContent>
  </Card>
);
