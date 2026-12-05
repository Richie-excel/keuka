import * as echarts from "echarts/core";
import { BarChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

/**
 * ECharts with only the pieces Keuka uses, so the rest of the library is left
 * out of the bundle. Add a chart type or component here before using it.
 */
echarts.use([BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

export { echarts };

/**
 * A CSS custom property as a colour the canvas can paint: ECharts draws on a
 * <canvas>, which does not understand `var(--…)`. Read again when the theme
 * changes.
 */
export function cssColor(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}
