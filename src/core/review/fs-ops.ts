import { randomUUID } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve, sep } from "node:path";
import yaml from "js-yaml";
import type { z } from "zod";
import type { Provenance } from "../schemas/provenance";
import {
  COLLECTION_SCHEMAS,
  parseTargetPath,
  type ReviewCollection,
  type TargetFormat,
} from "./collections";
import { computeLineDiff, type DiffResult } from "./diff";
import {
  resolveCandidateProvenance,
  StagedCandidateEnvelopeSchema,
} from "./staging-schema";

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  parsed?: unknown;
}

export interface StagedCandidateSummary {
  filename: string;
  target: string | null;
  collection: ReviewCollection | null;
  format: TargetFormat | null;
  isNew: boolean;
  provenance: Provenance | null;
  notes: string | null;
  stagedBy: string | null;
  stagedAt: string | null;
  currentText: string;
  proposedText: string;
  diff: DiffResult;
  validation: ValidationResult;
  parseError: string | null;
}

const STAGING_FILENAME_PATTERN = /^([^/\\]+)\.(yaml|yml|json)$/i;

function isWithinRoot(candidatePath: string, realRoot: string): boolean {
  return (
    candidatePath === realRoot || candidatePath.startsWith(`${realRoot}${sep}`)
  );
}

function mapZodIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.length > 0 ? issue.path.join(".") : "(root)",
    message: issue.message,
  }));
}

function parseRawData(
  rawText: string,
  format: TargetFormat,
): { ok: true; data: unknown } | { ok: false; error: string } {
  try {
    const data = format === "json" ? JSON.parse(rawText) : yaml.load(rawText);
    return { ok: true, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
}

function validateParsedPayload(
  collection: ReviewCollection,
  data: unknown,
): ValidationResult {
  const schema = COLLECTION_SCHEMAS[collection];
  const parsed = schema.safeParse(data);
  if (parsed.success) {
    return { valid: true, errors: [], parsed: parsed.data };
  }
  return { valid: false, errors: mapZodIssues(parsed.error) };
}

/**
 * Resolves a target path relative to `contentRoot`, rejecting path traversal,
 * invalid collection prefixes, unsupported extensions, and symlink escapes.
 */
export function resolveSafeTargetPath(
  contentRoot: string,
  target: string,
):
  | {
      ok: true;
      absolutePath: string;
      collection: ReviewCollection;
      relativePath: string;
      format: TargetFormat;
    }
  | { ok: false; error: string } {
  const parsed = parseTargetPath(target);
  if (!parsed.ok) {
    return parsed;
  }

  const realRoot = existsSync(contentRoot)
    ? realpathSync(contentRoot)
    : resolve(contentRoot);
  const collectionDir = resolve(realRoot, parsed.collection);
  const candidatePath = resolve(realRoot, parsed.relativePath);

  if (!candidatePath.startsWith(`${collectionDir}${sep}`)) {
    return { ok: false, error: "Target path escapes target collection root" };
  }

  let collectionStat: ReturnType<typeof lstatSync> | null = null;
  try {
    collectionStat = lstatSync(collectionDir);
  } catch {
    collectionStat = null;
  }

  if (collectionStat) {
    if (collectionStat.isSymbolicLink() || !collectionStat.isDirectory()) {
      return {
        ok: false,
        error: "Target collection path must be a regular directory",
      };
    }
    try {
      const realCollectionDir = realpathSync(collectionDir);
      if (realCollectionDir !== collectionDir) {
        return {
          ok: false,
          error: "Target collection resolves outside content root",
        };
      }
    } catch {
      return {
        ok: false,
        error: "Target collection contains an unresolvable symbolic link",
      };
    }
  }

  let candidateStat: ReturnType<typeof lstatSync> | null = null;
  try {
    candidateStat = lstatSync(candidatePath);
  } catch {
    candidateStat = null;
  }

  if (candidateStat) {
    if (candidateStat.isSymbolicLink()) {
      return { ok: false, error: "Target path must not be a symbolic link" };
    }
    if (!candidateStat.isFile()) {
      return { ok: false, error: "Target path must be a regular file" };
    }
    try {
      const realCandidate = realpathSync(candidatePath);
      if (!realCandidate.startsWith(`${collectionDir}${sep}`)) {
        return {
          ok: false,
          error: "Target path resolves outside target collection directory",
        };
      }
    } catch {
      return {
        ok: false,
        error: "Target path contains an unresolvable symbolic link",
      };
    }
  } else if (collectionStat) {
    let ancestor = dirname(candidatePath);
    while (ancestor.length >= collectionDir.length) {
      let ancestorStat: ReturnType<typeof lstatSync> | null = null;
      try {
        ancestorStat = lstatSync(ancestor);
      } catch {
        ancestorStat = null;
      }

      if (ancestorStat) {
        try {
          const realAncestor = realpathSync(ancestor);
          if (!isWithinRoot(realAncestor, collectionDir)) {
            return {
              ok: false,
              error:
                "Target path resolves outside target collection via symlink",
            };
          }
        } catch {
          return {
            ok: false,
            error: "Target path contains an unresolvable symbolic link",
          };
        }
        break;
      }

      const parent = dirname(ancestor);
      if (parent === ancestor || ancestor === collectionDir) {
        break;
      }
      ancestor = parent;
    }
  }

  return {
    ok: true,
    absolutePath: candidatePath,
    collection: parsed.collection,
    relativePath: parsed.relativePath,
    format: parsed.format,
  };
}

/**
 * Resolves a single staged filename directly inside `stagingDir`, rejecting
 * traversal, subdirectories, dotfiles (including `.gitkeep`), non-data
 * extensions, and symlinks.
 */
export function resolveSafeStagingFile(
  stagingDir: string,
  filename: string,
): { ok: true; absolutePath: string } | { ok: false; error: string } {
  if (
    typeof filename !== "string" ||
    filename.length === 0 ||
    filename.trim() !== filename
  ) {
    return { ok: false, error: "Staging filename must be a non-empty string" };
  }
  if (
    filename === ".gitkeep" ||
    filename.startsWith(".") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("..")
  ) {
    return { ok: false, error: "Invalid staging filename" };
  }
  if (!STAGING_FILENAME_PATTERN.test(filename)) {
    return {
      ok: false,
      error: "Staging filename must end with .yaml, .yml, or .json",
    };
  }

  const realStagingDir = existsSync(stagingDir)
    ? realpathSync(stagingDir)
    : resolve(stagingDir);
  const candidatePath = resolve(realStagingDir, filename);

  if (!candidatePath.startsWith(`${realStagingDir}${sep}`)) {
    return { ok: false, error: "Staging file escapes staging directory" };
  }

  try {
    const stat = lstatSync(candidatePath);
    if (stat.isSymbolicLink()) {
      return { ok: false, error: "Staging file must not be a symbolic link" };
    }
  } catch {
    // File may not exist yet (callers handle ENOENT as 404).
  }

  return { ok: true, absolutePath: candidatePath };
}

/**
 * Formats a validated payload object into canonical YAML or 2-space JSON with a
 * single trailing newline.
 */
export function serializePayload(data: unknown, format: TargetFormat): string {
  if (format === "json") {
    return `${JSON.stringify(data, null, 2)}\n`;
  }
  const dumped = yaml.dump(data, { lineWidth: 100, noRefs: true });
  return `${dumped.replace(/\n+$/, "")}\n`;
}

/**
 * Parses and validates raw editor text for `target`, returning validation
 * issues and a live line-by-line diff against the existing production file.
 */
export function validatePayloadText(
  contentRoot: string,
  target: string,
  rawText: string,
):
  | {
      ok: true;
      validation: ValidationResult;
      diff: DiffResult;
      currentText: string;
    }
  | { ok: false; error: string } {
  const safeTarget = resolveSafeTargetPath(contentRoot, target);
  if (!safeTarget.ok) {
    return safeTarget;
  }

  const currentText = existsSync(safeTarget.absolutePath)
    ? readFileSync(safeTarget.absolutePath, "utf8")
    : "";

  const parsed = parseRawData(rawText, safeTarget.format);
  if (!parsed.ok) {
    return {
      ok: true,
      validation: {
        valid: false,
        errors: [{ path: "(parse)", message: parsed.error }],
      },
      diff: computeLineDiff(currentText, rawText),
      currentText,
    };
  }

  const validation = validateParsedPayload(safeTarget.collection, parsed.data);
  return {
    ok: true,
    validation,
    diff: computeLineDiff(currentText, rawText),
    currentText,
  };
}

function buildMalformedSummary(
  filename: string,
  rawText: string,
  parseError: string,
  errors: ValidationIssue[],
  target: string | null = null,
): StagedCandidateSummary {
  return {
    filename,
    target,
    collection: null,
    format: null,
    isNew: true,
    provenance: null,
    notes: null,
    stagedBy: null,
    stagedAt: null,
    currentText: "",
    proposedText: rawText,
    diff: computeLineDiff("", rawText),
    validation: { valid: false, errors },
    parseError,
  };
}

/**
 * Lists and evaluates all staged candidate files in `stagingDir`. Malformed
 * files are surfaced with `parseError` rather than crashing the listing.
 */
export function listStagedCandidates(
  stagingDir: string,
  contentRoot: string,
): StagedCandidateSummary[] {
  if (!existsSync(stagingDir)) {
    return [];
  }

  const entries = readdirSync(stagingDir, { withFileTypes: true }).sort(
    (a, b) => a.name.localeCompare(b.name),
  );
  const results: StagedCandidateSummary[] = [];

  for (const entry of entries) {
    if (!entry.isFile()) {
      continue;
    }
    const safeFile = resolveSafeStagingFile(stagingDir, entry.name);
    if (!safeFile.ok) {
      continue;
    }

    const rawText = readFileSync(safeFile.absolutePath, "utf8");
    const fileFormat: TargetFormat = entry.name.toLowerCase().endsWith(".json")
      ? "json"
      : "yaml";
    const parsedFile = parseRawData(rawText, fileFormat);

    if (!parsedFile.ok) {
      results.push(
        buildMalformedSummary(entry.name, rawText, parsedFile.error, [
          { path: "(parse)", message: parsedFile.error },
        ]),
      );
      continue;
    }

    const envelopeResult = StagedCandidateEnvelopeSchema.safeParse(
      parsedFile.data,
    );
    if (!envelopeResult.success) {
      const issues = mapZodIssues(envelopeResult.error);
      const summaryMessage = issues
        .map((issue) => `${issue.path}: ${issue.message}`)
        .join("; ");
      results.push(
        buildMalformedSummary(
          entry.name,
          rawText,
          summaryMessage || "Invalid staged candidate envelope",
          issues,
        ),
      );
      continue;
    }

    const envelope = envelopeResult.data;
    const safeTarget = resolveSafeTargetPath(contentRoot, envelope.target);
    if (!safeTarget.ok) {
      results.push(
        buildMalformedSummary(
          entry.name,
          rawText,
          safeTarget.error,
          [{ path: "target", message: safeTarget.error }],
          envelope.target,
        ),
      );
      continue;
    }

    const isNew = !existsSync(safeTarget.absolutePath);
    const currentText = isNew
      ? ""
      : readFileSync(safeTarget.absolutePath, "utf8");
    const validation = validateParsedPayload(
      safeTarget.collection,
      envelope.payload,
    );
    const payloadToSerialize =
      validation.valid && validation.parsed !== undefined
        ? validation.parsed
        : envelope.payload;

    let proposedText: string;
    try {
      proposedText = serializePayload(payloadToSerialize, safeTarget.format);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      results.push(
        buildMalformedSummary(
          entry.name,
          rawText,
          `Failed to serialize payload: ${message}`,
          [{ path: "payload", message }],
          safeTarget.relativePath,
        ),
      );
      continue;
    }

    const diff = computeLineDiff(currentText, proposedText);
    const provenance = resolveCandidateProvenance(envelope);

    results.push({
      filename: entry.name,
      target: safeTarget.relativePath,
      collection: safeTarget.collection,
      format: safeTarget.format,
      isNew,
      provenance,
      notes: envelope.notes ?? null,
      stagedBy: envelope.stagedBy ?? null,
      stagedAt: envelope.stagedAt ?? null,
      currentText,
      proposedText,
      diff,
      validation,
      parseError: null,
    });
  }

  return results;
}

/**
 * Validates `rawText`, atomically writes the formatted payload to the target
 * content file, and deletes the corresponding staged file from `stagingDir`.
 */
export function approveStagedCandidate(
  stagingDir: string,
  contentRoot: string,
  filename: string,
  target: string,
  rawText: string,
):
  | { ok: true; writtenPath: string; deletedFilename: string }
  | {
      ok: false;
      status: 400 | 404 | 422;
      error: string;
      errors?: ValidationIssue[];
    } {
  const safeStaging = resolveSafeStagingFile(stagingDir, filename);
  if (!safeStaging.ok) {
    return { ok: false, status: 400, error: safeStaging.error };
  }
  if (!existsSync(safeStaging.absolutePath)) {
    return {
      ok: false,
      status: 404,
      error: `Staged file "${filename}" not found`,
    };
  }

  const safeTarget = resolveSafeTargetPath(contentRoot, target);
  if (!safeTarget.ok) {
    return { ok: false, status: 400, error: safeTarget.error };
  }

  const stagingFormat: TargetFormat = filename.toLowerCase().endsWith(".json")
    ? "json"
    : "yaml";
  const stagedRawText = readFileSync(safeStaging.absolutePath, "utf8");
  const parsedStaged = parseRawData(stagedRawText, stagingFormat);
  if (!parsedStaged.ok) {
    return {
      ok: false,
      status: 422,
      error: `Malformed staged file: ${parsedStaged.error}`,
      errors: [{ path: "(staging)", message: parsedStaged.error }],
    };
  }
  const envelopeResult = StagedCandidateEnvelopeSchema.safeParse(
    parsedStaged.data,
  );
  if (!envelopeResult.success) {
    return {
      ok: false,
      status: 422,
      error: "Malformed staged candidate envelope",
      errors: mapZodIssues(envelopeResult.error),
    };
  }
  if (envelopeResult.data.target !== safeTarget.relativePath) {
    return {
      ok: false,
      status: 400,
      error: `Target mismatch: staged file targets "${envelopeResult.data.target}", not "${safeTarget.relativePath}"`,
    };
  }

  const parsed = parseRawData(rawText, safeTarget.format);
  if (!parsed.ok) {
    return {
      ok: false,
      status: 422,
      error: parsed.error,
      errors: [{ path: "(parse)", message: parsed.error }],
    };
  }

  const validation = validateParsedPayload(safeTarget.collection, parsed.data);
  if (!validation.valid) {
    return {
      ok: false,
      status: 422,
      error: "Payload failed schema validation",
      errors: validation.errors,
    };
  }

  const formatted = serializePayload(validation.parsed, safeTarget.format);
  const targetDir = dirname(safeTarget.absolutePath);
  mkdirSync(targetDir, { recursive: true });

  const tmpPath = `${safeTarget.absolutePath}.tmp-${process.pid}-${randomUUID()}`;
  try {
    writeFileSync(tmpPath, formatted, { encoding: "utf8", flag: "wx" });
    renameSync(tmpPath, safeTarget.absolutePath);
  } catch (err) {
    if (existsSync(tmpPath)) {
      try {
        unlinkSync(tmpPath);
      } catch {
        // Ignore cleanup failure when surfacing write error.
      }
    }
    throw err;
  }

  unlinkSync(safeStaging.absolutePath);

  return {
    ok: true,
    writtenPath: safeTarget.relativePath,
    deletedFilename: filename,
  };
}

/**
 * Deletes a single staged candidate file from `stagingDir`.
 */
export function rejectStagedCandidate(
  stagingDir: string,
  filename: string,
):
  | { ok: true; deletedFilename: string }
  | { ok: false; status: 400 | 404; error: string } {
  const safeStaging = resolveSafeStagingFile(stagingDir, filename);
  if (!safeStaging.ok) {
    return { ok: false, status: 400, error: safeStaging.error };
  }
  if (!existsSync(safeStaging.absolutePath)) {
    return {
      ok: false,
      status: 404,
      error: `Staged file "${filename}" not found`,
    };
  }

  unlinkSync(safeStaging.absolutePath);
  return { ok: true, deletedFilename: filename };
}
