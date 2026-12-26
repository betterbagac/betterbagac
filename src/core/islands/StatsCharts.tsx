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

const AXIS_COLOR = "rgba(0, 0, 0, 0.65)";
const GRID_COLOR = "rgba(0, 0, 0, 0.08)";

function paletteColor(palette: readonly string[], index: number): string {
  if (palette.length === 0) return "currentColor";
  return palette[index % palette.length] ?? palette[0] ?? "currentColor";
}

function baseLineOptions(): ChartOptions<"line"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: AXIS_COLOR, usePointStyle: true },
      },
    },
    scales: {
      x: {
        ticks: { color: AXIS_COLOR },
        grid: { color: GRID_COLOR },
      },
      y: {
        beginAtZero: true,
        ticks: { color: AXIS_COLOR },
        grid: { color: GRID_COLOR },
      },
    },
  };
}

function baseBarOptions(): ChartOptions<"bar"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: AXIS_COLOR, usePointStyle: true },
      },
    },
    scales: {
      x: {
        ticks: { color: AXIS_COLOR },
        grid: { color: GRID_COLOR },
      },
      y: {
        beginAtZero: true,
        ticks: { color: AXIS_COLOR },
        grid: { color: GRID_COLOR },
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
  const points: PopulationTrend = populationTrend ?? data ?? [];
  const color = paletteColor(chartPalette, 0);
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
        <Line data={chartData} options={baseLineOptions()} />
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
  const items: BarangayStat = barangays ?? data ?? [];
  const colors = items.map((_, index) => paletteColor(chartPalette, index));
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
        <Bar data={chartData} options={baseBarOptions()} />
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
      const color = paletteColor(chartPalette, index);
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
        <Line data={chartData} options={baseLineOptions()} />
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
