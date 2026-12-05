import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "next-themes";
import ReactEChartsCore from "echarts-for-react/lib/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cssColor, echarts } from "@/lib/echarts";
import { formatMoney } from "@/lib/utils";
import { useCountUp } from "@/shared/hooks/use-count-up";

export interface PurchaseTrendPoint {
  date: string;
  value: number;
}

/**
 * Purchase value by day, drawn with ECharts: bars grow in one after the other
 * with a cocoa-to-gold gradient, glow when pointed at, and the period's total
 * counts up above them. Redrawn in the theme's colours when it changes.
 */
export function PurchaseTrendCard({ data }: { data: PurchaseTrendPoint[] }) {
  const { t, i18n } = useTranslation();
  const { resolvedTheme } = useTheme();
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const shownTotal = useCountUp(total);

  const option = useMemo(() => {
    const dark = resolvedTheme === "dark";
    // Text is black in light mode and white in dark (see index.css): taken from
    // the theme itself, since the page's colours may not have switched yet.
    const ink = dark ? "#ffffff" : "#000000";
    const cocoa = cssColor("--color-cocoa-700", "#5c3423");
    const gold = cssColor("--color-amber-500", "#b9822f");
    const grid = dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";

    return {
      grid: { left: 8, right: 8, top: 16, bottom: 4, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow", shadowStyle: { color: "rgba(185,130,47,0.12)" } },
        backgroundColor: dark ? "#2a1c13" : "#ffffff",
        borderWidth: 0,
        padding: [8, 12],
        textStyle: { color: ink, fontSize: 12 },
        extraCssText: "border-radius:10px;box-shadow:0 12px 32px -12px rgba(0,0,0,0.45);",
        valueFormatter: (value: number) => formatMoney(value),
      },
      xAxis: {
        type: "category",
        data: data.map((point) => point.date),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: ink, fontSize: 11 },
      },
      yAxis: {
        type: "value",
        splitLine: { lineStyle: { color: grid, type: "dashed" } },
        axisLabel: {
          color: ink,
          fontSize: 11,
          formatter: (value: number) =>
            value >= 1_000_000
              ? `${(value / 1_000_000).toLocaleString(i18n.language, { maximumFractionDigits: 1 })}M`
              : `${Math.round(value / 1000)}k`,
        },
      },
      series: [
        {
          type: "bar",
          name: t("dashboard.client.purchaseTrend"),
          data: data.map((point) => point.value),
          barMaxWidth: 28,
          itemStyle: {
            borderRadius: [8, 8, 2, 2],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: gold },
              { offset: 1, color: cocoa },
            ]),
          },
          emphasis: {
            itemStyle: { shadowBlur: 18, shadowColor: "rgba(185,130,47,0.65)" },
          },
          // Each bar rises a little after the one before it.
          animationDuration: 900,
          animationEasing: "cubicOut",
          animationDelay: (index: number) => index * 60,
          animationDurationUpdate: 600,
        },
      ],
    };
  }, [data, resolvedTheme, t, i18n.language]);

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="font-bold">{t("dashboard.client.purchaseTrend")}</CardTitle>
        <p className="text-2xl font-semibold tabular-nums">{formatMoney(Math.round(shownTotal))}</p>
      </CardHeader>
      <CardContent className="pt-1">
        <ReactEChartsCore
          echarts={echarts}
          option={option}
          notMerge
          style={{ height: 176, width: "100%" }}
          opts={{ renderer: "canvas" }}
        />
      </CardContent>
    </Card>
  );
}
