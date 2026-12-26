import { type Provenance, SOURCE_TIERS, type SourceTier } from "@core/schemas";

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
