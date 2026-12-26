import {
  type Category,
  type DpwhDataset,
  type Finance,
  type Government,
  type History,
  type Legislative,
  type News,
  type Provenance,
  type Service,
  SOURCE_TIERS,
  type SourceTier,
  type Statistics,
} from "@core/schemas";

export const PROVENANCE_DATASET_IDS = [
  "categories",
  "services",
  "finance",
  "dpwh",
  "statistics",
  "legislative",
  "news",
  "government",
  "history",
] as const;
export type ProvenanceDatasetId = (typeof PROVENANCE_DATASET_IDS)[number];
export type ProvenanceDatasetLabels = Record<ProvenanceDatasetId, string>;

export interface ProvenanceSourceEntry<T> {
  data: T;
  filePath?: string;
}

export interface ProvenanceCollections {
  categories: ProvenanceSourceEntry<Category>[];
  services: ProvenanceSourceEntry<Service>[];
  finance: ProvenanceSourceEntry<Finance>[];
  dpwh: ProvenanceSourceEntry<DpwhDataset>[];
  statistics: ProvenanceSourceEntry<Statistics>[];
  legislative: ProvenanceSourceEntry<Legislative>[];
  news: ProvenanceSourceEntry<News>[];
  government: ProvenanceSourceEntry<Government>[];
  history: ProvenanceSourceEntry<History>[];
}

export interface DatasetProvenanceRecord {
  provenance?: Provenance | null;
  isPartial?: boolean;
}

export interface DatasetProvenanceInput {
  id: string;
  label: string;
  records: DatasetProvenanceRecord[];
  sourcePath?: string;
}

export interface DatasetProvenanceRow {
  id: string;
  label: string;
  sourcePath?: string;
  total: number;
  verified: number;
  unverifiedLegacy: number;
  partial: number;
  tiers: Record<SourceTier, number>;
  latestRetrievedAt: string | null;
}

export interface ProvenanceSummary {
  total: number;
  verified: number;
  unverifiedLegacy: number;
  partial: number;
  tiers: Record<SourceTier, number>;
  latestRetrievedAt: string | null;
  datasets: DatasetProvenanceRow[];
}

function emptyTiers(): Record<SourceTier, number> {
  const tiers = {} as Record<SourceTier, number>;
  for (const tier of SOURCE_TIERS) {
    tiers[tier] = 0;
  }
  return tiers;
}

function laterDate(
  current: string | null,
  candidate: string | null | undefined,
): string | null {
  const value = candidate?.trim();
  if (!value) return current;
  if (current === null || value > current) return value;
  return current;
}

export function buildProvenanceSummary(
  datasets: DatasetProvenanceInput[],
): ProvenanceSummary {
  const rows: DatasetProvenanceRow[] = [];
  const totals = {
    total: 0,
    verified: 0,
    unverifiedLegacy: 0,
    partial: 0,
    tiers: emptyTiers(),
    latestRetrievedAt: null as string | null,
  };

  for (const dataset of datasets) {
    const records = dataset.records ?? [];
    const tiers = emptyTiers();
    let verified = 0;
    let unverifiedLegacy = 0;
    let partial = 0;
    let latestRetrievedAt: string | null = null;

    for (const record of records) {
      const tier: SourceTier =
        record.provenance?.sourceTier ?? "unverified-legacy";
      tiers[tier] += 1;
      if (tier === "unverified-legacy") {
        unverifiedLegacy += 1;
      } else {
        verified += 1;
      }
      if (record.isPartial === true) partial += 1;
      latestRetrievedAt = laterDate(
        latestRetrievedAt,
        record.provenance?.retrievedAt,
      );
    }

    const row: DatasetProvenanceRow = {
      id: dataset.id,
      label: dataset.label,
      ...(dataset.sourcePath ? { sourcePath: dataset.sourcePath } : {}),
      total: records.length,
      verified,
      unverifiedLegacy,
      partial,
      tiers,
      latestRetrievedAt,
    };
    rows.push(row);

    totals.total += row.total;
    totals.verified += row.verified;
    totals.unverifiedLegacy += row.unverifiedLegacy;
    totals.partial += row.partial;
    for (const tier of SOURCE_TIERS) {
      totals.tiers[tier] += row.tiers[tier];
    }
    totals.latestRetrievedAt = laterDate(
      totals.latestRetrievedAt,
      row.latestRetrievedAt,
    );
  }

  return {
    ...totals,
    datasets: rows,
  };
}

function firstEntryPath(
  entries: Array<{ filePath?: string }>,
): string | undefined {
  return entries.find(
    (entry) =>
      typeof entry.filePath === "string" && entry.filePath.trim() !== "",
  )?.filePath;
}

export function buildProvenanceDatasets(
  collections: ProvenanceCollections,
  labels: ProvenanceDatasetLabels,
): DatasetProvenanceInput[] {
  const categoryRecords: DatasetProvenanceRecord[] = collections.categories.map(
    () => ({ isPartial: false }),
  );

  const serviceRecords: DatasetProvenanceRecord[] = collections.services.map(
    (entry) => ({
      provenance: entry.data.provenance,
      isPartial: entry.data.isPartial,
    }),
  );

  const financeRecords: DatasetProvenanceRecord[] = collections.finance.map(
    (entry) => ({
      provenance: entry.data.provenance,
      isPartial: false,
    }),
  );

  const dpwhRecords: DatasetProvenanceRecord[] = collections.dpwh.flatMap(
    (entry) =>
      entry.data.projects.map(() => ({
        provenance: entry.data.provenance,
        isPartial: false,
      })),
  );

  const statisticsRecords: DatasetProvenanceRecord[] =
    collections.statistics.map((entry) => ({
      provenance: entry.data.provenance,
      isPartial: false,
    }));

  const legislativeRecords: DatasetProvenanceRecord[] =
    collections.legislative.map((entry) => ({
      provenance: entry.data.provenance,
      isPartial: false,
    }));

  const newsRecords: DatasetProvenanceRecord[] = collections.news.map(
    (entry) => ({
      provenance: entry.data.provenance,
      isPartial: false,
    }),
  );

  const governmentRecords: DatasetProvenanceRecord[] =
    collections.government.map((entry) => ({
      provenance: entry.data.provenance,
      isPartial: false,
    }));

  const historyRecords: DatasetProvenanceRecord[] = collections.history.flatMap(
    (entry) => [
      ...entry.data.timeline.map((item) => ({
        provenance: item.provenance ?? entry.data.provenance,
        isPartial: false,
      })),
      {
        provenance: entry.data.originCard.provenance,
        isPartial: false,
      },
    ],
  );

  return [
    {
      id: "categories",
      label: labels.categories,
      sourcePath: "src/site/content/categories",
      records: categoryRecords,
    },
    {
      id: "services",
      label: labels.services,
      sourcePath: "src/site/content/services",
      records: serviceRecords,
    },
    {
      id: "finance",
      label: labels.finance,
      sourcePath:
        firstEntryPath(collections.finance) ?? "src/site/content/finance",
      records: financeRecords,
    },
    {
      id: "dpwh",
      label: labels.dpwh,
      sourcePath: firstEntryPath(collections.dpwh) ?? "src/site/content/dpwh",
      records: dpwhRecords,
    },
    {
      id: "statistics",
      label: labels.statistics,
      sourcePath:
        firstEntryPath(collections.statistics) ?? "src/site/content/statistics",
      records: statisticsRecords,
    },
    {
      id: "legislative",
      label: labels.legislative,
      sourcePath: "src/site/content/legislative",
      records: legislativeRecords,
    },
    {
      id: "news",
      label: labels.news,
      sourcePath: "src/site/content/news",
      records: newsRecords,
    },
    {
      id: "government",
      label: labels.government,
      sourcePath:
        firstEntryPath(collections.government) ?? "src/site/content/government",
      records: governmentRecords,
    },
    {
      id: "history",
      label: labels.history,
      sourcePath:
        firstEntryPath(collections.history) ?? "src/site/content/history",
      records: historyRecords,
    },
  ];
}
