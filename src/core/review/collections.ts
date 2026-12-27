import type { z } from "zod";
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
} from "../schemas/collections";

export const REVIEW_COLLECTIONS = [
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

export type ReviewCollection = (typeof REVIEW_COLLECTIONS)[number];

export type TargetFormat = "yaml" | "json";

export const COLLECTION_SCHEMAS: Record<ReviewCollection, z.ZodTypeAny> = {
  categories: CategorySchema,
  services: ServiceSchema,
  finance: FinanceSchema,
  dpwh: DpwhDatasetSchema,
  statistics: StatisticsSchema,
  legislative: LegislativeSchema,
  news: NewsSchema,
  government: GovernmentSchema,
  history: HistorySchema,
};

const REVIEW_COLLECTION_SET = new Set<string>(REVIEW_COLLECTIONS);
const SEGMENT_PATTERN = /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/;
const DATA_FILENAME_PATTERN =
  /^([a-zA-Z0-9_-][a-zA-Z0-9._-]*)\.(yaml|yml|json)$/;

/**
 * Validates a relative candidate target path inside the site content tree and
 * resolves its collection and serialization format.
 */
export function parseTargetPath(target: string):
  | {
      ok: true;
      collection: ReviewCollection;
      relativePath: string;
      format: TargetFormat;
    }
  | { ok: false; error: string } {
  if (
    typeof target !== "string" ||
    target.length === 0 ||
    target.trim() !== target
  ) {
    return { ok: false, error: "Target path must be a non-empty string" };
  }
  if (target.startsWith("/")) {
    return { ok: false, error: "Target path must be relative, not absolute" };
  }
  if (target.includes("\\")) {
    return { ok: false, error: "Target path must use forward slashes" };
  }

  const segments = target.split("/");
  if (segments.length < 2) {
    return {
      ok: false,
      error: "Target path must include a collection prefix and filename",
    };
  }
  if (
    segments.some(
      (segment) =>
        segment.length === 0 ||
        segment === "." ||
        segment === ".." ||
        !SEGMENT_PATTERN.test(segment),
    )
  ) {
    return {
      ok: false,
      error: "Target path contains invalid or disallowed path segments",
    };
  }

  const [collection] = segments;
  if (!REVIEW_COLLECTION_SET.has(collection)) {
    return { ok: false, error: `Unknown collection "${collection}"` };
  }

  const filename = segments[segments.length - 1];
  const match = DATA_FILENAME_PATTERN.exec(filename);
  if (!match) {
    return {
      ok: false,
      error:
        "Target path must end with lowercase .yaml, .yml, or .json and have a valid filename",
    };
  }

  const format: TargetFormat = match[2] === "json" ? "json" : "yaml";

  return {
    ok: true,
    collection: collection as ReviewCollection,
    relativePath: target,
    format,
  };
}
