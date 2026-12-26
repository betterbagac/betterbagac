import type { Provenance } from "@core/schemas";

export interface RepoRef {
  owner: string;
  name: string;
  branch: string;
}

export type IssueTemplate =
  | "data-correction.yml"
  | "missing-service-info.yml"
  | "filipino-translation.yml";

export interface IssueUrlOptions {
  template: IssueTemplate;
  recordId?: string;
  pageUrl?: string;
  currentValue?: string;
  proposedValue?: string;
  sourceUrl?: string;
}

export interface MailtoOptions {
  subject?: string;
  body?: string;
  recordId?: string;
  pageUrl?: string;
  currentValue?: string;
  proposedValue?: string;
  sourceUrl?: string;
}

function githubBase(repo: RepoRef): string {
  return `https://github.com/${repo.owner}/${repo.name}`;
}

function encodeFilePath(filePath: string): string {
  return filePath
    .replace(/^\/+/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function appendParam(
  params: URLSearchParams,
  name: string,
  value: string | undefined,
): void {
  if (value === undefined) return;
  if (value.trim() === "") return;
  params.set(name, value);
}

export function buildEditUrl(repo: RepoRef, filePath: string): string {
  return `${githubBase(repo)}/edit/${encodeURIComponent(repo.branch)}/${encodeFilePath(filePath)}`;
}

export function buildHistoryUrl(repo: RepoRef, filePath: string): string {
  return `${githubBase(repo)}/commits/${encodeURIComponent(repo.branch)}/${encodeFilePath(filePath)}`;
}

export function buildIssueUrl(repo: RepoRef, options: IssueUrlOptions): string {
  const params = new URLSearchParams();
  params.set("template", options.template);
  appendParam(params, "record", options.recordId);
  appendParam(params, "page", options.pageUrl);
  appendParam(params, "current", options.currentValue);
  appendParam(params, "proposed", options.proposedValue);
  appendParam(params, "source", options.sourceUrl);
  return `${githubBase(repo)}/issues/new?${params.toString()}`;
}

function buildFallbackBody(options: MailtoOptions): string | undefined {
  if (options.body !== undefined) {
    return options.body.trim() === "" ? undefined : options.body;
  }
  const lines: string[] = [];
  if (options.recordId?.trim()) lines.push(`Record: ${options.recordId}`);
  if (options.pageUrl?.trim()) lines.push(`Page: ${options.pageUrl}`);
  if (options.currentValue?.trim()) {
    lines.push(`Current value: ${options.currentValue}`);
  }
  if (options.proposedValue?.trim()) {
    lines.push(`Proposed: ${options.proposedValue}`);
  }
  if (options.sourceUrl?.trim()) lines.push(`Source: ${options.sourceUrl}`);
  return lines.length > 0 ? lines.join("\n") : undefined;
}

export function buildMailtoFallback(
  email: string,
  options: MailtoOptions,
): string {
  const hasStructuredFields = Boolean(
    options.recordId?.trim() ||
      options.pageUrl?.trim() ||
      options.currentValue?.trim() ||
      options.proposedValue?.trim() ||
      options.sourceUrl?.trim(),
  );
  const subject =
    options.subject !== undefined
      ? options.subject
      : options.recordId?.trim()
        ? `Civic data feedback: ${options.recordId}`
        : hasStructuredFields
          ? "Civic data feedback"
          : undefined;
  const body = buildFallbackBody(options);

  const pairs: Array<[string, string]> = [];
  if (subject !== undefined && subject.trim() !== "") {
    pairs.push(["subject", subject]);
  }
  if (body !== undefined && body.trim() !== "") {
    pairs.push(["body", body]);
  }
  if (pairs.length === 0) return `mailto:${email}`;
  const query = pairs
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join("&");
  return `mailto:${email}?${query}`;
}

export function formatCitation(provenance: Provenance): string {
  const name = provenance.sourceName.trim() || "Unknown source";
  const notes: string[] = [];
  if (provenance.sourceTier === "unverified-legacy") {
    notes.push("source pending verification");
  }
  const retrievedAt = provenance.retrievedAt?.trim();
  if (retrievedAt) notes.push(`retrieved ${retrievedAt}`);
  const head = notes.length > 0 ? `${name} (${notes.join("; ")})` : name;
  const sourceUrl = provenance.sourceUrl?.trim();
  return sourceUrl ? `${head}, ${sourceUrl}` : head;
}
