import type { Provenance, SourceTier } from "@core/schemas";

export const CIVIC_FACT_ATTRIBUTE = "data-civic-fact";
export const CIVIC_FACT_SELECTOR = `[${CIVIC_FACT_ATTRIBUTE}]`;

const CIVIC_FACT_TIERS = [
  "primary-official",
  "official-social",
  "news-civic",
  "folklore-historical",
  "unverified-legacy",
] as const satisfies readonly SourceTier[];

/**
 * Payload attached to every inline provenance stamp trigger.
 *
 * It extends the content provenance metadata with the exact repository path
 * and optional display context so the shared popover island can render
 * GitHub contribution links without hydrating each fact separately.
 */
export interface CivicFactPayload extends Provenance {
  /** Exact repository-relative path of the record source file. */
  filePath?: string;
  /** Stable identifier used in pre-filled GitHub issue forms. */
  recordId?: string;
  /** Short fact label or metric name shown for context. */
  label?: string;
  /** Current value shown for context and pre-filled in issue reports. */
  value?: string;
  /** Optional shorter publisher label for the inline stamp. */
  stampLabel?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

function isSourceTier(value: unknown): value is SourceTier {
  return (
    typeof value === "string" &&
    (CIVIC_FACT_TIERS as readonly string[]).includes(value)
  );
}

export function serializeCivicFact(payload: CivicFactPayload): string {
  return JSON.stringify(payload);
}

export function parseCivicFact(
  input: string | null | undefined,
): CivicFactPayload | null {
  if (!input) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    return null;
  }

  if (!isRecord(parsed)) return null;

  const sourceName = readNonEmptyString(parsed.sourceName);
  if (!sourceName || !isSourceTier(parsed.sourceTier)) return null;

  const payload: CivicFactPayload = {
    sourceName,
    sourceTier: parsed.sourceTier,
  };

  const sourceUrl = readNonEmptyString(parsed.sourceUrl);
  if (sourceUrl) payload.sourceUrl = sourceUrl;
  const retrievedAt = readNonEmptyString(parsed.retrievedAt);
  if (retrievedAt) payload.retrievedAt = retrievedAt;
  const excerpt = readNonEmptyString(parsed.excerpt);
  if (excerpt) payload.excerpt = excerpt;
  const filePath = readNonEmptyString(parsed.filePath);
  if (filePath) payload.filePath = filePath;
  const recordId = readNonEmptyString(parsed.recordId);
  if (recordId) payload.recordId = recordId;
  const label = readNonEmptyString(parsed.label);
  if (label) payload.label = label;
  const value = readNonEmptyString(parsed.value);
  if (value) payload.value = value;
  const stampLabel = readNonEmptyString(parsed.stampLabel);
  if (stampLabel) payload.stampLabel = stampLabel;

  return payload;
}

export function isUnverifiedLegacy(payload: CivicFactPayload): boolean {
  return payload.sourceTier === "unverified-legacy";
}

const COMPACT_SOURCE_NAME_MAX = 26;

/**
 * Shortens a source name for the inline provenance stamp without dropping the
 * retrieval date that follows it. Parenthetical acronyms and leading agency
 * acronyms win; longer names are trimmed at a word boundary.
 */
export function compactSourceName(sourceName: string): string {
  const trimmed = sourceName.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";

  const parentheticalAcronym = trimmed.match(/\(([A-Z][A-Z0-9&.-]{1,})\)/);
  if (parentheticalAcronym) return parentheticalAcronym[1];

  const leadingAcronym = trimmed.match(/^([A-Z]{2,}[A-Z0-9&.-]*)\s+\S/);
  if (leadingAcronym) return leadingAcronym[1];

  if (trimmed.length <= COMPACT_SOURCE_NAME_MAX) return trimmed;

  const ellipsis = "…";
  const candidate = trimmed.slice(0, COMPACT_SOURCE_NAME_MAX - ellipsis.length);
  const lastSpace = candidate.lastIndexOf(" ");
  const base = (lastSpace > 0 ? candidate.slice(0, lastSpace) : candidate)
    .replace(/[\s,;:–—-]+$/u, "")
    .trimEnd();
  return `${base}${ellipsis}`;
}
