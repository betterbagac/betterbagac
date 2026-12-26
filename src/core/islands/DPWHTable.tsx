import { type Lang, tChrome } from "@core/i18n/chrome";
import { Badge, type BadgeVariant } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import { Input } from "@core/islands/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@core/islands/ui/tabs";
import { compactSourceName, serializeCivicFact } from "@core/lib/civic-fact";
import type { DpwhProject, Provenance } from "@core/schemas";
import * as React from "react";

export interface DPWHTableProps {
  lang: Lang;
  projects: DpwhProject[];
  provenance: Provenance;
  sourceFilePath: string;
  pageSize?: number;
}

type CategoryTabId = "all" | "roads" | "floodControl" | "buildings" | "water";

type StatusKind = "completed" | "ongoing" | "forProcurement" | "unknown";

const CATEGORY_TABS: ReadonlyArray<{
  id: CategoryTabId;
  labelKey: string;
}> = [
  { id: "all", labelKey: "dpwh.tab.all" },
  { id: "roads", labelKey: "dpwh.tab.roads" },
  { id: "floodControl", labelKey: "dpwh.tab.floodControl" },
  { id: "buildings", labelKey: "dpwh.tab.buildings" },
  { id: "water", labelKey: "dpwh.tab.water" },
];

const STATUS_VARIANTS: Record<StatusKind, BadgeVariant> = {
  completed: "verified",
  ongoing: "warning",
  forProcurement: "outline",
  unknown: "outline",
};

function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function matchesCategory(category: string, tab: CategoryTabId): boolean {
  const normalized = category.toLowerCase();
  switch (tab) {
    case "all":
      return true;
    case "roads":
      return /road|bridge/.test(normalized);
    case "floodControl":
      return /flood|drainage/.test(normalized);
    case "buildings":
      return /building|facilit/.test(normalized);
    case "water":
      return /water/.test(normalized);
    default:
      return true;
  }
}

function resolveStatus(project: DpwhProject): StatusKind {
  const label = project.statusLabel?.trim().toLowerCase() ?? "";
  if (label) {
    if (label.includes("complet")) return "completed";
    if (label.includes("ongoing") || label.includes("progress")) {
      return "ongoing";
    }
    if (label.includes("procure") || label.includes("award")) {
      return "forProcurement";
    }
  }

  const status = project.status;
  if (typeof status === "number" && Number.isFinite(status)) {
    if (status === 100 || status === 2) return "completed";
    if (status === 1 || (status > 0 && status < 100)) return "ongoing";
    if (status === 0) return "forProcurement";
  }
  if (typeof status === "string") {
    const normalized = status.toLowerCase();
    if (normalized.includes("complet")) return "completed";
    if (normalized.includes("ongoing") || normalized.includes("progress")) {
      return "ongoing";
    }
    if (normalized.includes("procure") || normalized.includes("award")) {
      return "forProcurement";
    }
  }
  return "unknown";
}

function formatPeso(value: number): string {
  return `₱${value.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function DPWHTable({
  lang,
  projects,
  provenance,
  sourceFilePath,
  pageSize = 8,
}: DPWHTableProps) {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const [activeTab, setActiveTab] = React.useState<CategoryTabId>("all");
  const [query, setQuery] = React.useState("");
  const [visibleCount, setVisibleCount] = React.useState(safePageSize);

  React.useEffect(() => {
    setVisibleCount(safePageSize);
  }, [safePageSize]);

  const filteredProjects = React.useMemo(() => {
    const tokens = foldText(query)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((token) => token.length > 0);

    const filtered = projects.filter((project) => {
      if (!matchesCategory(project.category, activeTab)) return false;
      if (tokens.length === 0) return true;
      const title =
        typeof (project as { title?: unknown }).title === "string"
          ? String((project as { title?: string }).title)
          : "";
      const haystack = foldText(
        [
          project.id,
          project.name,
          title,
          project.location ?? "",
          project.contractor ?? "",
        ].join(" "),
      );
      return tokens.every((token) => haystack.includes(token));
    });

    return [
      ...filtered.filter((project) => project.cost > 0),
      ...filtered.filter((project) => project.cost <= 0),
    ];
  }, [activeTab, projects, query]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProjects.length;
  const isPending = provenance.sourceTier === "unverified-legacy";
  const compactSource = compactSourceName(provenance.sourceName);
  const stampLabel = isPending
    ? tChrome(lang, "civicFact.sourcePending")
    : provenance.retrievedAt
      ? `${compactSource} · ${provenance.retrievedAt}`
      : compactSource;
  const notListedLabel = tChrome(lang, "dpwh.notListed");
  const pendingLabel = tChrome(lang, "dpwh.pending");
  const sourceLabel = `${tChrome(lang, "civicFact.source")}: ${stampLabel}`;

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => {
        setActiveTab(value as CategoryTabId);
        setVisibleCount(safePageSize);
      }}
      className="space-y-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <TabsList aria-label={tChrome(lang, "dpwh.title")}>
          {CATEGORY_TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tChrome(lang, tab.labelKey)}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="w-full lg:max-w-xs">
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(safePageSize);
            }}
            placeholder={tChrome(lang, "dpwh.searchPlaceholder")}
            aria-label={tChrome(lang, "dpwh.searchLabel")}
            autoComplete="off"
          />
        </div>
      </div>

      <TabsContent value={activeTab} className="mt-0">
        {visibleProjects.length === 0 ? (
          <div className="rounded-[var(--radius-container)] border border-border bg-band/40 px-4 py-8 text-center text-sm text-ink-muted">
            {tChrome(lang, "dpwh.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[var(--radius-container)] border border-border bg-card">
            <table className="block w-full border-collapse text-left text-sm md:table md:min-w-[56rem]">
              <thead className="hidden border-b border-border bg-band/60 md:table-header-group">
                <tr>
                  <th
                    scope="col"
                    className="px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.project")}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.location")}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.contractor")}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 text-right font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.cost")}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.status")}
                  </th>
                  <th
                    scope="col"
                    className="px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted"
                  >
                    {tChrome(lang, "dpwh.column.date")}
                  </th>
                </tr>
              </thead>
              <tbody className="block space-y-3 md:table-row-group md:space-y-0 md:divide-y md:divide-border">
                {visibleProjects.map((project) => {
                  const statusKind = resolveStatus(project);
                  const statusLabel = tChrome(
                    lang,
                    `dpwh.status.${statusKind}`,
                  );
                  const cost = formatPeso(project.cost);
                  const payload = serializeCivicFact({
                    ...provenance,
                    filePath: sourceFilePath,
                    recordId: `dpwh/projects#${project.id}`,
                    label: project.name,
                    value: cost,
                    stampLabel,
                  });

                  return (
                    <tr
                      key={project.id}
                      className="block rounded-[var(--radius-container)] border border-border bg-surface p-4 align-top transition-colors duration-150 hover:bg-band/30 md:table-row md:rounded-none md:border-0 md:border-b md:bg-transparent md:p-0"
                    >
                      <td className="block px-0 py-2 md:table-cell md:px-3 md:py-3">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.project")}
                        </div>
                        <span className="block font-mono text-xs text-ink-muted">
                          {project.id}
                        </span>
                        <span className="mt-0.5 block font-medium leading-snug text-ink">
                          {project.name}
                        </span>
                      </td>
                      <td className="block px-0 py-2 text-xs leading-relaxed text-ink-muted md:table-cell md:px-3 md:py-3">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.location")}
                        </div>
                        {project.location ?? notListedLabel}
                      </td>
                      <td className="block px-0 py-2 text-xs leading-relaxed text-ink-muted md:table-cell md:px-3 md:py-3">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.contractor")}
                        </div>
                        {project.contractor ?? notListedLabel}
                      </td>
                      <td className="block px-0 py-2 font-mono text-xs tabular-nums text-ink md:table-cell md:px-3 md:py-3 md:text-right">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.cost")}
                        </div>
                        <span className="block whitespace-nowrap text-left tabular-nums md:text-right">
                          {cost}
                        </span>
                        <span className="mt-1 flex justify-start md:justify-end">
                          <button
                            type="button"
                            data-civic-fact={payload}
                            aria-label={sourceLabel}
                            aria-haspopup="dialog"
                            title={sourceLabel}
                            className="relative inline-flex max-w-full items-center gap-1.5 rounded-[var(--radius-stamp)] border border-border bg-band/70 px-1.5 py-0.5 font-mono text-xs leading-tight text-ink-muted transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2 after:content-[''] hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                          >
                            <span
                              aria-hidden="true"
                              className={
                                isPending
                                  ? "h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-warn)]"
                                  : "h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--status-ok)]"
                              }
                            />
                            <span className="truncate">{stampLabel}</span>
                          </button>
                        </span>
                      </td>
                      <td className="block px-0 py-2 md:table-cell md:px-3 md:py-3">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.status")}
                        </div>
                        <Badge variant={STATUS_VARIANTS[statusKind]}>
                          {statusLabel}
                        </Badge>
                      </td>
                      <td className="block whitespace-nowrap px-0 py-2 font-mono text-xs text-ink-muted md:table-cell md:px-3 md:py-3">
                        <div className="mb-1 block font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-muted md:hidden">
                          {tChrome(lang, "dpwh.column.date")}
                        </div>
                        {project.date ?? pendingLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            {tChrome(lang, "dpwh.showing", {
              shown: visibleProjects.length,
              total: filteredProjects.length,
            })}
          </p>
          {hasMore ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + safePageSize, filteredProjects.length),
                  )
                }
              >
                {tChrome(lang, "dpwh.loadMore")}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setVisibleCount(filteredProjects.length)}
              >
                {tChrome(lang, "dpwh.showAll")}
              </Button>
            </div>
          ) : null}
        </div>
      </TabsContent>
    </Tabs>
  );
}

export default DPWHTable;
