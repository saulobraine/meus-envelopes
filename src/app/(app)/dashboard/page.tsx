"use client";

import { useState, useEffect } from "react";
import { OverviewCards } from "@/components/dashboard/OverviewCards";
import { FinancialChart } from "@/components/dashboard/FinancialChart";
import { StackedBarChart } from "@/components/dashboard/StackedBarChart";
import { PeriodSelector } from "@/components/dashboard/PeriodSelector";
import { ChartSkeleton } from "@/components/ui/skeletons";
import { getFinancialChartData } from "@/app/_actions/dashboard/getFinancialChartData";

interface ChartData {
  data: Array<{
    period: string;
    [key: string]: string | number;
  }>;
  envelopes: string[];
}

export default function DashboardPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<
    | "7-days"
    | "this-month"
    | "last-month"
    | "3-months"
    | "6-months"
    | "12-months"
    | "all-time"
  >("7-days");

  const [chartData, setChartData] = useState<ChartData>({
    data: [],
    envelopes: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        const response: ChartData = await getFinancialChartData(selectedPeriod);
        if (isMounted) {
          setChartData(response);
        }
      } catch (error) {
        console.error("Erro ao carregar dados do gráfico:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [selectedPeriod]);

  const hasChartData =
    chartData.envelopes &&
    chartData.envelopes.length > 0 &&
    chartData.data &&
    chartData.data.length > 0 &&
    chartData.data.some((point) =>
      chartData.envelopes.some((env) => {
        const val = point[env];
        return typeof val === "number" && val !== 0;
      })
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bem-vindo ao seu Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Acompanhe suas finanças em um só lugar
          </p>
        </div>
        <PeriodSelector
          value={selectedPeriod}
          onValueChange={setSelectedPeriod}
          className="w-full sm:w-48"
        />
      </div>

      <OverviewCards period={selectedPeriod} />

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : hasChartData ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FinancialChart
            initialChartData={chartData.data || []}
            envelopes={chartData.envelopes || []}
          />
          <StackedBarChart
            initialChartData={chartData.data || []}
            envelopes={chartData.envelopes || []}
          />
        </div>
      ) : null}
    </div>
  );
}
