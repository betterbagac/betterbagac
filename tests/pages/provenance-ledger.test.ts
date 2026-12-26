import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  buildProvenanceDatasets,
  buildProvenanceSummary,
  type ProvenanceCollections,
  type ProvenanceDatasetLabels,
} from "@core/lib/provenance";
import {
  CategorySchema,
  DpwhDatasetSchema,
  FinanceSchema,
  GovernmentSchema,
  HistorySchema,
  LegislativeSchema,
  NewsSchema,
  ServiceSchema,
  StatisticsSchema,
} from "@core/schemas";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

const CONTENT_ROOT = "src/site/content";

interface DiskEntry<T> {
  data: T;
  filePath: string;
}

function listFiles(directory: string, pattern: RegExp): string[] {
  return readdirSync(join(CONTENT_ROOT, directory))
    .filter((entry) => pattern.test(entry))
    .sort();
}

function loadYamlCollection<T>(
  directory: string,
  schema: { parse: (input: unknown) => T },
): DiskEntry<T>[] {
  return listFiles(directory, /\.ya?ml$/i).map((file) => ({
    data: schema.parse(
      yaml.load(readFileSync(join(CONTENT_ROOT, directory, file), "utf8")),
    ),
    filePath: `src/site/content/${directory}/${file}`,
  }));
}

function loadSingleYaml<T>(
  relativePath: string,
  schema: { parse: (input: unknown) => T },
): DiskEntry<T> {
  return {
    data: schema.parse(
      yaml.load(readFileSync(join(CONTENT_ROOT, relativePath), "utf8")),
    ),
    filePath: `src/site/content/${relativePath}`,
  };
}

function loadJson<T>(
  relativePath: string,
  schema: { parse: (input: unknown) => T },
): DiskEntry<T> {
  return {
    data: schema.parse(
      JSON.parse(readFileSync(join(CONTENT_ROOT, relativePath), "utf8")),
    ),
    filePath: `src/site/content/${relativePath}`,
  };
}

const labels: ProvenanceDatasetLabels = {
  categories: "Service Categories",
  services: "Municipal Services",
  finance: "Municipal Finance",
  dpwh: "DPWH Infrastructure Projects",
  statistics: "Statistics & Indicators",
  legislative: "Legislative Records",
  news: "News & Updates",
  government: "Government Directory",
  history: "History & Origin",
};

function loadCollections(): ProvenanceCollections {
  return {
    categories: loadYamlCollection("categories", CategorySchema),
    services: loadYamlCollection("services", ServiceSchema),
    finance: [loadSingleYaml("finance/fy2024.yaml", FinanceSchema)],
    dpwh: [loadJson("dpwh/projects.json", DpwhDatasetSchema)],
    statistics: [loadSingleYaml("statistics/bagac.yaml", StatisticsSchema)],
    legislative: loadYamlCollection("legislative", LegislativeSchema),
    news: loadYamlCollection("news", NewsSchema),
    government: [loadSingleYaml("government/bagac.yaml", GovernmentSchema)],
    history: [loadSingleYaml("history/bagac.yaml", HistorySchema)],
  };
}

function findRow(
  summary: ReturnType<typeof buildProvenanceSummary>,
  id: string,
) {
  const row = summary.datasets.find((dataset) => dataset.id === id);
  if (!row) throw new Error(`Missing provenance row: ${id}`);
  return row;
}

describe("provenance ledger aggregation against migrated collections on disk", () => {
  const collections = loadCollections();
  const summary = buildProvenanceSummary(
    buildProvenanceDatasets(collections, labels),
  );

  it("aggregates all 9 migrated content collections in canonical order", () => {
    expect(summary.datasets.map((row) => row.id)).toEqual([
      "categories",
      "services",
      "finance",
      "dpwh",
      "statistics",
      "legislative",
      "news",
      "government",
      "history",
    ]);
    for (const row of summary.datasets) {
      expect(row.label, `${row.id} label`).toBe(
        labels[row.id as keyof ProvenanceDatasetLabels],
      );
      expect(row.sourcePath, `${row.id} sourcePath`).toBeTruthy();
    }
  });

  it("counts categories, services, finance, DPWH rows, statistics, legislative, news, government, and history accurately", () => {
    expect(findRow(summary, "categories")).toMatchObject({
      total: 10,
      verified: 0,
      unverifiedLegacy: 10,
      partial: 0,
      latestRetrievedAt: null,
    });

    expect(findRow(summary, "services")).toMatchObject({
      total: 80,
      verified: 0,
      unverifiedLegacy: 80,
      partial: 61,
      latestRetrievedAt: null,
    });

    expect(findRow(summary, "finance")).toMatchObject({
      total: 1,
      verified: 1,
      unverifiedLegacy: 0,
      partial: 0,
      latestRetrievedAt: "2026-11-09",
    });

    expect(findRow(summary, "dpwh")).toMatchObject({
      total: 118,
      verified: 118,
      unverifiedLegacy: 0,
      partial: 0,
      latestRetrievedAt: "2026-10-25",
    });

    expect(findRow(summary, "statistics")).toMatchObject({
      total: 1,
      verified: 0,
      unverifiedLegacy: 1,
      partial: 0,
      latestRetrievedAt: null,
    });

    expect(findRow(summary, "legislative")).toMatchObject({
      total: 2,
      verified: 2,
      unverifiedLegacy: 0,
      partial: 0,
      latestRetrievedAt: "2026-10-25",
    });

    expect(findRow(summary, "news")).toMatchObject({
      total: 5,
      verified: 0,
      unverifiedLegacy: 5,
      partial: 0,
      latestRetrievedAt: null,
    });

    expect(findRow(summary, "government")).toMatchObject({
      total: 1,
      verified: 0,
      unverifiedLegacy: 1,
      partial: 0,
      latestRetrievedAt: null,
    });

    expect(findRow(summary, "history")).toMatchObject({
      total: 8,
      verified: 1,
      unverifiedLegacy: 7,
      partial: 0,
      latestRetrievedAt: "2026-12-27",
    });
  });

  it("reports source tiers for each dataset including primary-official, news-civic, folklore-historical, and unverified-legacy", () => {
    expect(findRow(summary, "categories").tiers).toEqual({
      "primary-official": 0,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 10,
    });
    expect(findRow(summary, "services").tiers).toEqual({
      "primary-official": 0,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 80,
    });
    expect(findRow(summary, "finance").tiers).toEqual({
      "primary-official": 1,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 0,
    });
    expect(findRow(summary, "dpwh").tiers).toEqual({
      "primary-official": 118,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 0,
    });
    expect(findRow(summary, "legislative").tiers).toEqual({
      "primary-official": 0,
      "official-social": 0,
      "news-civic": 2,
      "folklore-historical": 0,
      "unverified-legacy": 0,
    });
    expect(findRow(summary, "history").tiers).toEqual({
      "primary-official": 0,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 1,
      "unverified-legacy": 7,
    });
  });

  it("totals records, verified, unverified-legacy, partial counts, tier sums, and the latest retrieval date", () => {
    expect(summary.total).toBe(226);
    expect(summary.verified).toBe(122);
    expect(summary.unverifiedLegacy).toBe(104);
    expect(summary.partial).toBe(61);
    expect(summary.tiers).toEqual({
      "primary-official": 119,
      "official-social": 0,
      "news-civic": 2,
      "folklore-historical": 1,
      "unverified-legacy": 104,
    });
    expect(summary.verified + summary.unverifiedLegacy).toBe(summary.total);
    expect(
      Object.values(summary.tiers).reduce((sum, count) => sum + count, 0),
    ).toBe(summary.total);
    expect(summary.latestRetrievedAt).toBe("2026-12-27");
  });
});
