import type { Lang } from "@core/i18n/chrome";
import { resolveLocalizedText } from "@core/lib/services";
import type { Statistics } from "@core/schemas";
import {
  BarController,
  BarElement,
  CategoryScale,
  type ChartData,
  Chart as ChartJS,
  type ChartOptions,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import * as React from "react";
import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  BarController,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
);

type PopulationTrend = NonNullable<Statistics["populationTrend"]>;
type BarangayStat = NonNullable<Statistics["barangays"]>;
type CmciStat = NonNullable<Statistics["cmci"]>;

export interface PopulationTrendsChartProps {
  chartPalette: readonly string[];
  lang?: Lang;
  data?: Statistics["populationTrend"];
  populationTrend?: Statistics["populationTrend"];
  title?: string;
}

export interface BarangayPopulationChartProps {
  chartPalette: readonly string[];
  lang?: Lang;
  data?: Statistics["barangays"];
  barangays?: Statistics["barangays"];
  title?: string;
}

export interface CmciPillarTrendsChartProps {
  chartPalette: readonly string[];
  lang?: Lang;
  data?: Statistics["cmci"];
  cmci?: Statistics["cmci"];
  title?: string;
}

export interface StatsChartsProps {
  chartPalette: readonly string[];
  lang?: Lang;
  statistics?: Statistics;
  data?: Statistics;
}

const FALLBACK_AXIS_COLOR = "rgba(0, 0, 0, 0.65)";
const FALLBACK_GRID_COLOR = "rgba(0, 0, 0, 0.08)";

interface ChartColors {
  axis: string;
  grid: string;
  palette: readonly string[];
}

function resolveColorVar(
  probe: HTMLElement | null,
  styles: CSSStyleDeclaration,
  name: string,
  fallback: string,
): string {
  const raw = styles.getPropertyValue(name).trim();
  if (raw.length === 0) return fallback;
  if (!raw.includes("light-dark(") && !raw.includes("var(")) {
    return raw;
  }
  if (probe) {
    probe.style.color = "";
    probe.style.color = `var(${name})`;
    const computed = window.getComputedStyle(probe).color.trim();
    if (
      computed.length > 0 &&
      !computed.includes("light-dark(") &&
      !computed.includes("var(")
    ) {
      return computed;
    }
  }
  return fallback;
}

function resolveSeriesPalette(
  probe: HTMLElement | null,
  styles: CSSStyleDeclaration,
  fallbackPalette: readonly string[],
): string[] {
  const resolved: string[] = [];
  for (let i = 1; i <= 8; i++) {
    const fallback =
      fallbackPalette[(i - 1) % fallbackPalette.length] ??
      fallbackPalette[0] ??
      "";
    const val = resolveColorVar(probe, styles, `--chart-${i}`, fallback);
    if (val.length > 0) resolved.push(val);
  }
  return resolved.length > 0 ? resolved : [...fallbackPalette];
}

function samePalette(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function useChartColors(fallbackPalette: readonly string[]): ChartColors {
  const [colors, setColors] = React.useState<ChartColors>({
    axis: FALLBACK_AXIS_COLOR,
    grid: FALLBACK_GRID_COLOR,
    palette: fallbackPalette,
  });

  React.useEffect(() => {
    const update = () => {
      let probe: HTMLElement | null = null;
      try {
        const root = document.documentElement;
        if (document.body) {
          probe = document.createElement("span");
          probe.setAttribute("aria-hidden", "true");
          probe.style.position = "absolute";
          probe.style.visibility = "hidden";
          probe.style.pointerEvents = "none";
          document.body.appendChild(probe);
        }
        const styles = window.getComputedStyle(root);
        const axis = resolveColorVar(
          probe,
          styles,
          "--ink-muted",
          FALLBACK_AXIS_COLOR,
        );
        const grid = resolveColorVar(
          probe,
          styles,
          "--border",
          FALLBACK_GRID_COLOR,
        );
        const palette = resolveSeriesPalette(probe, styles, fallbackPalette);
        setColors((previous) =>
          previous.axis === axis &&
          previous.grid === grid &&
          samePalette(previous.palette, palette)
            ? previous
            : { axis, grid, palette },
        );
      } catch {
        setColors((previous) =>
          previous.axis === FALLBACK_AXIS_COLOR &&
          previous.grid === FALLBACK_GRID_COLOR &&
          samePalette(previous.palette, fallbackPalette)
            ? previous
            : {
                axis: FALLBACK_AXIS_COLOR,
                grid: FALLBACK_GRID_COLOR,
                palette: fallbackPalette,
              },
        );
      } finally {
        probe?.remove();
      }
    };

    update();
    const media =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    if (media) {
      media.addEventListener("change", update);
    }
    window.addEventListener("portal-theme-change", update);

    return () => {
      if (media) {
        media.removeEventListener("change", update);
      }
      window.removeEventListener("portal-theme-change", update);
    };
  }, [fallbackPalette]);

  return colors;
}

function paletteColor(palette: readonly string[], index: number): string {
  if (palette.length === 0) return "currentColor";
  return palette[index % palette.length] ?? palette[0] ?? "currentColor";
}

function baseLineOptions(colors: ChartColors): ChartOptions<"line"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: colors.axis, usePointStyle: true },
      },
    },
    scales: {
      x: {
        ticks: { color: colors.axis },
        grid: { color: colors.grid },
      },
      y: {
        beginAtZero: true,
        ticks: { color: colors.axis },
        grid: { color: colors.grid },
      },
    },
  };
}

function baseBarOptions(colors: ChartColors): ChartOptions<"bar"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: colors.axis, usePointStyle: true },
      },
    },
    scales: {
      x: {
        ticks: { color: colors.axis },
        grid: { color: colors.grid },
      },
      y: {
        beginAtZero: true,
        ticks: { color: colors.axis },
        grid: { color: colors.grid },
      },
    },
  };
}

function useCanvasReady(): boolean {
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (active) setReady(Boolean(context));
    } catch {
      if (active) setReady(false);
    }
    return () => {
      active = false;
    };
  }, []);

  return ready;
}

function ChartFigure({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="rounded-[var(--radius-container)] border border-border bg-card p-4">
      <figcaption className="font-display text-base font-semibold text-ink">
        {title}
      </figcaption>
      <div className="relative mt-3 h-64 w-full">{children}</div>
      <p className="sr-only">{summary}</p>
    </figure>
  );
}

export function PopulationTrendsChart({
  chartPalette,
  lang = "en",
  data,
  populationTrend,
  title,
}: PopulationTrendsChartProps) {
  const canvasReady = useCanvasReady();
  const chartColors = useChartColors(chartPalette);
  const points: PopulationTrend = populationTrend ?? data ?? [];
  const color = paletteColor(chartColors.palette, 0);
  const heading =
    title ?? (lang === "fil" ? "Takbo ng Populasyon" : "Population Trends");

  const labels = points.map((point) => String(point.year));
  const chartData: ChartData<"line", number[], string> = {
    labels,
    datasets: [
      {
        label: lang === "fil" ? "Populasyon" : "Population",
        data: points.map((point) => point.population),
        borderColor: color,
        backgroundColor: color,
        pointBorderColor: color,
        pointBackgroundColor: color,
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.25,
        fill: false,
      },
    ],
  };

  const summary = points
    .map((point) => `${point.year}: ${point.population}`)
    .join(", ");

  return (
    <ChartFigure title={heading} summary={summary}>
      {canvasReady ? (
        <Line data={chartData} options={baseLineOptions(chartColors)} />
      ) : (
        <p className="text-sm tabular-nums text-ink-muted">{summary}</p>
      )}
    </ChartFigure>
  );
}

export function BarangayPopulationChart({
  chartPalette,
  lang = "en",
  data,
  barangays,
  title,
}: BarangayPopulationChartProps) {
  const canvasReady = useCanvasReady();
  const chartColors = useChartColors(chartPalette);
  const items: BarangayStat = barangays ?? data ?? [];
  const colors = items.map((_, index) =>
    paletteColor(chartColors.palette, index),
  );
  const heading =
    title ??
    (lang === "fil" ? "Populasyon ng mga Barangay" : "Barangay Population");

  const labels = items.map((item) => item.name);
  const chartData: ChartData<"bar", number[], string> = {
    labels,
    datasets: [
      {
        label: lang === "fil" ? "Populasyon" : "Population",
        data: items.map((item) => item.population),
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1,
      },
    ],
  };

  const summary = items
    .map((item) => `${item.name}: ${item.population}`)
    .join(", ");

  return (
    <ChartFigure title={heading} summary={summary}>
      {canvasReady ? (
        <Bar data={chartData} options={baseBarOptions(chartColors)} />
      ) : (
        <p className="text-sm tabular-nums text-ink-muted">{summary}</p>
      )}
    </ChartFigure>
  );
}

export function CmciPillarTrendsChart({
  chartPalette,
  lang = "en",
  data,
  cmci,
  title,
}: CmciPillarTrendsChartProps) {
  const canvasReady = useCanvasReady();
  const chartColors = useChartColors(chartPalette);
  const cmciData: CmciStat | undefined = cmci ?? data;
  const years = cmciData?.years ?? [];
  const pillars = cmciData?.pillars ?? [];
  const yearRange =
    years.length > 0 ? `${years[0]}-${years[years.length - 1]}` : "";
  const heading =
    title ??
    (lang === "fil"
      ? `Puntos ng CMCI Pillar${yearRange ? ` (${yearRange})` : ""}`
      : `CMCI Pillar Scores${yearRange ? ` (${yearRange})` : ""}`);

  const labels = years.map((year) => String(year));
  const chartData: ChartData<"line", (number | null)[], string> = {
    labels,
    datasets: pillars.map((pillar, index) => {
      const color = paletteColor(chartColors.palette, index);
      return {
        label: resolveLocalizedText(pillar.name, lang),
        data: pillar.scores,
        borderColor: color,
        backgroundColor: color,
        pointBorderColor: color,
        pointBackgroundColor: color,
        borderWidth: 2,
        pointRadius: 2,
        spanGaps: true,
        tension: 0.2,
        fill: false,
      };
    }),
  };

  const summary = pillars
    .map(
      (pillar) =>
        `${resolveLocalizedText(pillar.name, lang)}: ${pillar.scores
          .map((score, index) => `${years[index] ?? index}=${score ?? "n/a"}`)
          .join(", ")}`,
    )
    .join("; ");

  return (
    <ChartFigure title={heading} summary={summary}>
      {canvasReady ? (
        <Line data={chartData} options={baseLineOptions(chartColors)} />
      ) : (
        <p className="text-sm tabular-nums text-ink-muted">{summary}</p>
      )}
    </ChartFigure>
  );
}

export function StatsCharts({
  chartPalette,
  lang = "en",
  statistics,
  data,
}: StatsChartsProps) {
  const stats = statistics ?? data;
  if (!stats) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {stats.populationTrend?.length ? (
        <PopulationTrendsChart
          chartPalette={chartPalette}
          lang={lang}
          populationTrend={stats.populationTrend}
        />
      ) : null}
      {stats.barangays?.length ? (
        <BarangayPopulationChart
          chartPalette={chartPalette}
          lang={lang}
          barangays={stats.barangays}
        />
      ) : null}
      {stats.cmci?.pillars.length ? (
        <div className="lg:col-span-2">
          <CmciPillarTrendsChart
            chartPalette={chartPalette}
            lang={lang}
            cmci={stats.cmci}
          />
        </div>
      ) : null}
    </div>
  );
}

export default StatsCharts;
