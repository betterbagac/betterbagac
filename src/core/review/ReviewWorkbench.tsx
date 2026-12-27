import { Badge, type BadgeVariant } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@core/islands/ui/dialog";
import { Input } from "@core/islands/ui/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@core/islands/ui/tabs";
import { cn } from "@core/lib/cn";
import type { SourceTier } from "@core/schemas/provenance";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  FileDiff,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReviewCollection } from "./collections";
import type { DiffLine, DiffResult } from "./diff";
import type {
  StagedCandidateSummary,
  ValidationIssue,
  ValidationResult,
} from "./fs-ops";

const COLLECTION_OPTIONS: readonly ReviewCollection[] = [
  "categories",
  "services",
  "finance",
  "dpwh",
  "statistics",
  "legislative",
  "news",
  "government",
  "history",
];

interface DraftState {
  rawText: string;
  validation: ValidationResult;
  diff: DiffResult;
  isDirty: boolean;
}

interface StatusBanner {
  tone: "ok" | "alert";
  message: string;
}

interface SideBySideRow {
  key: string;
  left: DiffLine | null;
  right: DiffLine | null;
}

function buildSideBySideRows(lines: DiffLine[]): SideBySideRow[] {
  const rows: SideBySideRow[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (line.kind === "unchanged") {
      rows.push({
        key: `u-${line.oldLineNumber ?? index}-${line.newLineNumber ?? index}`,
        left: line,
        right: line,
      });
      index += 1;
      continue;
    }

    const removed: DiffLine[] = [];
    const added: DiffLine[] = [];
    while (index < lines.length && lines[index].kind !== "unchanged") {
      if (lines[index].kind === "removed") {
        removed.push(lines[index]);
      } else {
        added.push(lines[index]);
      }
      index += 1;
    }

    const pairCount = Math.max(removed.length, added.length);
    for (let offset = 0; offset < pairCount; offset += 1) {
      const left = removed[offset] ?? null;
      const right = added[offset] ?? null;
      rows.push({
        key: `c-${index}-${offset}-${left?.oldLineNumber ?? "n"}-${right?.newLineNumber ?? "n"}`,
        left,
        right,
      });
    }
  }

  return rows;
}

function getTierBadgeVariant(tier: SourceTier): BadgeVariant {
  switch (tier) {
    case "primary-official":
      return "verified";
    case "unverified-legacy":
      return "warning";
    default:
      return "outline";
  }
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function ReviewWorkbench() {
  const [candidates, setCandidates] = useState<StagedCandidateSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedFilename, setSelectedFilename] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [collectionFilter, setCollectionFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState<"diff" | "editor">("diff");
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const [validatingFilename, setValidatingFilename] = useState<string | null>(
    null,
  );
  const [busyAction, setBusyAction] = useState<"approve" | "reject" | null>(
    null,
  );
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<StatusBanner | null>(null);

  const validateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const validateAbortRef = useRef<AbortController | null>(null);
  const validateSeqRef = useRef(0);

  const cancelPendingValidation = useCallback(() => {
    validateSeqRef.current += 1;
    if (validateTimerRef.current) {
      clearTimeout(validateTimerRef.current);
      validateTimerRef.current = null;
    }
    validateAbortRef.current?.abort();
    validateAbortRef.current = null;
    setValidatingFilename(null);
  }, []);

  const fetchCandidates = useCallback(async () => {
    cancelPendingValidation();
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/_review/api/candidates", {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          body?.error ?? `Failed to load candidates (HTTP ${response.status})`,
        );
      }
      const data = (await response.json()) as {
        candidates?: StagedCandidateSummary[];
      };
      const items = Array.isArray(data.candidates) ? data.candidates : [];
      setCandidates(items);
      setDrafts({});
      setSelectedFilename((current) => {
        if (current && items.some((item) => item.filename === current)) {
          return current;
        }
        return items[0]?.filename ?? null;
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load staged candidates";
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, [cancelPendingValidation]);

  useEffect(() => {
    void fetchCandidates();
    return () => {
      cancelPendingValidation();
    };
  }, [fetchCandidates, cancelPendingValidation]);

  const filteredCandidates = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return candidates.filter((candidate) => {
      if (collectionFilter !== "all") {
        if (collectionFilter === "malformed") {
          if (!candidate.parseError) return false;
        } else if (candidate.collection !== collectionFilter) {
          return false;
        }
      }
      if (!query) return true;
      const haystack = [
        candidate.filename,
        candidate.target ?? "",
        candidate.collection ?? "",
        candidate.provenance?.sourceName ?? "",
        candidate.provenance?.sourceTier ?? "",
        candidate.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [candidates, collectionFilter, searchQuery]);

  useEffect(() => {
    if (filteredCandidates.length === 0) {
      return;
    }
    const stillVisible = filteredCandidates.some(
      (item) => item.filename === selectedFilename,
    );
    if (!stillVisible) {
      setSelectedFilename(filteredCandidates[0].filename);
    }
  }, [filteredCandidates, selectedFilename]);

  const selectedCandidate = useMemo(() => {
    if (!selectedFilename) return null;
    return (
      filteredCandidates.find((item) => item.filename === selectedFilename) ??
      null
    );
  }, [filteredCandidates, selectedFilename]);

  const activeDraft: DraftState | null = useMemo(() => {
    if (!selectedCandidate) return null;
    return (
      drafts[selectedCandidate.filename] ?? {
        rawText: selectedCandidate.proposedText,
        validation: selectedCandidate.validation,
        diff: selectedCandidate.diff,
        isDirty: false,
      }
    );
  }, [drafts, selectedCandidate]);

  const sideBySideRows = useMemo(() => {
    if (!activeDraft) return [];
    return buildSideBySideRows(activeDraft.diff.lines);
  }, [activeDraft]);

  const handleEditorChange = (
    candidate: StagedCandidateSummary,
    text: string,
  ) => {
    const filename = candidate.filename;
    const target = candidate.target;

    setDrafts((prev) => {
      const existing = prev[filename] ?? {
        rawText: candidate.proposedText,
        validation: candidate.validation,
        diff: candidate.diff,
        isDirty: false,
      };
      return {
        ...prev,
        [filename]: {
          ...existing,
          rawText: text,
          isDirty: text !== candidate.proposedText,
        },
      };
    });

    if (!target || candidate.parseError) {
      return;
    }

    const seq = validateSeqRef.current + 1;
    validateSeqRef.current = seq;
    if (validateTimerRef.current) {
      clearTimeout(validateTimerRef.current);
      validateTimerRef.current = null;
    }
    validateAbortRef.current?.abort();
    validateAbortRef.current = null;
    setValidatingFilename(filename);

    validateTimerRef.current = setTimeout(() => {
      validateTimerRef.current = null;
      if (validateSeqRef.current !== seq) {
        return;
      }
      const controller = new AbortController();
      validateAbortRef.current = controller;

      void fetch("/_review/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, rawText: text }),
        signal: controller.signal,
      })
        .then(async (response) => {
          if (validateSeqRef.current !== seq) {
            return;
          }
          const payload = (await response.json().catch(() => null)) as {
            valid?: boolean;
            errors?: ValidationIssue[];
            diff?: DiffResult;
            error?: string;
          } | null;

          if (!response.ok || !payload) {
            throw new Error(
              payload?.error ??
                `Validation request failed (HTTP ${response.status})`,
            );
          }

          setDrafts((prev) => {
            const current = prev[filename];
            if (!current || current.rawText !== text) {
              return prev;
            }
            return {
              ...prev,
              [filename]: {
                ...current,
                validation: {
                  valid: Boolean(payload.valid),
                  errors: Array.isArray(payload.errors) ? payload.errors : [],
                },
                diff: payload.diff ?? current.diff,
              },
            };
          });
        })
        .catch((err: unknown) => {
          if (
            validateSeqRef.current !== seq ||
            (err instanceof DOMException && err.name === "AbortError")
          ) {
            return;
          }
          const message =
            err instanceof Error ? err.message : "Validation failed";
          setDrafts((prev) => {
            const current = prev[filename];
            if (!current || current.rawText !== text) {
              return prev;
            }
            return {
              ...prev,
              [filename]: {
                ...current,
                validation: {
                  valid: false,
                  errors: [{ path: "(network)", message }],
                },
              },
            };
          });
        })
        .finally(() => {
          if (validateSeqRef.current === seq) {
            setValidatingFilename((current) =>
              current === filename ? null : current,
            );
          }
        });
    }, 300);
  };

  const removeCandidateFromState = (filename: string) => {
    cancelPendingValidation();
    const nextCandidates = candidates.filter(
      (item) => item.filename !== filename,
    );
    setCandidates(nextCandidates);
    setSelectedFilename((current) =>
      current === filename ? (nextCandidates[0]?.filename ?? null) : current,
    );
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[filename];
      return next;
    });
  };

  const handleApprove = async () => {
    if (
      !selectedCandidate ||
      !activeDraft ||
      !selectedCandidate.target ||
      selectedCandidate.parseError
    ) {
      return;
    }

    setBusyAction("approve");
    setStatusBanner(null);

    try {
      const response = await fetch("/_review/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: selectedCandidate.filename,
          target: selectedCandidate.target,
          rawText: activeDraft.rawText,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        writtenPath?: string;
        deletedFilename?: string;
        error?: string;
        errors?: ValidationIssue[];
      } | null;

      if (!response.ok || !payload?.ok) {
        if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
          setDrafts((prev) => ({
            ...prev,
            [selectedCandidate.filename]: {
              ...activeDraft,
              validation: { valid: false, errors: payload.errors ?? [] },
            },
          }));
        }
        setStatusBanner({
          tone: "alert",
          message: payload?.error ?? `Approve failed (HTTP ${response.status})`,
        });
        return;
      }

      removeCandidateFromState(selectedCandidate.filename);
      setStatusBanner({
        tone: "ok",
        message: `Approved and wrote ${payload.writtenPath ?? selectedCandidate.target}. Removed ${payload.deletedFilename ?? selectedCandidate.filename} from staging.`,
      });
    } catch (err) {
      setStatusBanner({
        tone: "alert",
        message:
          err instanceof Error ? err.message : "Failed to approve candidate",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!selectedCandidate) return;

    setBusyAction("reject");
    setStatusBanner(null);

    try {
      const response = await fetch("/_review/api/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: selectedCandidate.filename }),
      });
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        deletedFilename?: string;
        error?: string;
      } | null;

      if (!response.ok || !payload?.ok) {
        setStatusBanner({
          tone: "alert",
          message: payload?.error ?? `Reject failed (HTTP ${response.status})`,
        });
        return;
      }

      setRejectDialogOpen(false);
      removeCandidateFromState(selectedCandidate.filename);
      setStatusBanner({
        tone: "ok",
        message: `Rejected and deleted ${payload.deletedFilename ?? selectedCandidate.filename} from staging.`,
      });
    } catch (err) {
      setStatusBanner({
        tone: "alert",
        message:
          err instanceof Error ? err.message : "Failed to reject candidate",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const isValidatingSelected =
    selectedCandidate !== null &&
    validatingFilename === selectedCandidate.filename;

  const canApprove = Boolean(
    selectedCandidate &&
      activeDraft &&
      selectedCandidate.target &&
      !selectedCandidate.parseError &&
      activeDraft.validation.valid &&
      !isValidatingSelected &&
      busyAction === null,
  );

  const hasMalformed = candidates.some((item) => item.parseError !== null);

  return (
    <div className="min-h-screen bg-ground text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-xl font-bold tracking-[-0.02em] text-ink sm:text-2xl">
              Staging Review Workbench
            </h1>
            <Badge variant="warning">Dev only</Badge>
            <span className="font-mono text-xs text-ink-muted tabular-nums">
              {candidates.length} pending
            </span>
          </div>

          <Button
            variant="outline"
            className="min-h-11 px-4"
            onClick={() => void fetchCandidates()}
            disabled={loading || busyAction !== null}
          >
            <RefreshCw
              aria-hidden="true"
              className={cn("h-4 w-4", loading && "animate-spin")}
            />
            Refresh
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {statusBanner ? (
          <div
            role={statusBanner.tone === "ok" ? "status" : "alert"}
            className={cn(
              "mb-6 flex items-start justify-between gap-3 rounded-[var(--radius-container)] border bg-surface px-4 py-3 text-sm",
              statusBanner.tone === "ok"
                ? "border-[var(--status-ok)] text-ink"
                : "border-[var(--status-alert)] text-ink",
            )}
          >
            <div className="flex items-start gap-2.5">
              {statusBanner.tone === "ok" ? (
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-ok"
                />
              ) : (
                <AlertTriangle
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-status-alert"
                />
              )}
              <span>{statusBanner.message}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setStatusBanner(null)}
              className="inline-flex min-h-11 min-w-11 -my-2 -mr-2 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {loading && candidates.length === 0 ? (
          <div
            role="status"
            className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-[var(--radius-container)] border border-border bg-surface p-8 text-center"
          >
            <Loader2
              aria-hidden="true"
              className="h-6 w-6 animate-spin text-accent"
            />
            <p className="text-sm text-ink-muted">Loading staged candidates…</p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-4 rounded-[var(--radius-container)] border border-[var(--status-alert)] bg-surface p-6"
          >
            <div className="flex items-center gap-2 text-status-alert">
              <AlertTriangle aria-hidden="true" className="h-5 w-5" />
              <h2 className="font-display text-lg font-bold text-ink">
                Unable to load staged candidates
              </h2>
            </div>
            <p className="text-sm text-ink-muted">{loadError}</p>
            <Button
              variant="outline"
              className="min-h-11 px-4"
              onClick={() => void fetchCandidates()}
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Try again
            </Button>
          </div>
        ) : candidates.length === 0 ? (
          <section className="mx-auto max-w-2xl rounded-[var(--radius-container)] border border-border bg-surface p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-band text-ink-muted">
              <Inbox aria-hidden="true" className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-ink">
              No staged candidates
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Place YAML or JSON candidate envelopes in{" "}
              <code className="rounded-[var(--radius-stamp)] border border-border bg-band px-1.5 py-0.5 font-mono text-xs text-ink">
                src/site/content/_staging/
              </code>{" "}
              with <code className="font-mono text-xs text-ink">target</code>,{" "}
              <code className="font-mono text-xs text-ink">provenance</code>,
              and <code className="font-mono text-xs text-ink">payload</code>{" "}
              fields, then click Refresh to inspect, validate, and approve them.
            </p>
          </section>
        ) : (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <aside
              aria-label="Staged candidate queue"
              className="w-full shrink-0 rounded-[var(--radius-container)] border border-border bg-surface p-4 lg:w-80 xl:w-96"
            >
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  />
                  <Input
                    type="search"
                    aria-label="Filter candidates"
                    placeholder="Filter by path, source, or note…"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="min-h-11 pl-9"
                  />
                </div>

                <div>
                  <label htmlFor="review-collection-filter" className="sr-only">
                    Filter by collection
                  </label>
                  <select
                    id="review-collection-filter"
                    aria-label="Filter by collection"
                    value={collectionFilter}
                    onChange={(event) =>
                      setCollectionFilter(event.target.value)
                    }
                    className="min-h-11 w-full rounded-[var(--radius-control)] border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                  >
                    <option value="all">
                      All collections ({candidates.length})
                    </option>
                    {COLLECTION_OPTIONS.map((col) => (
                      <option key={col} value={col}>
                        {col}
                      </option>
                    ))}
                    {hasMalformed ? (
                      <option value="malformed">Malformed files</option>
                    ) : null}
                  </select>
                </div>
              </div>

              <div className="mt-4 border-t border-border pt-3">
                {filteredCandidates.length === 0 ? (
                  <div className="py-6 text-center">
                    <p className="text-sm text-ink-muted">
                      No staged candidates match the current filters.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-3 min-h-11"
                      onClick={() => {
                        setSearchQuery("");
                        setCollectionFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {filteredCandidates.map((candidate) => {
                      const isSelected =
                        candidate.filename === selectedCandidate?.filename;
                      const draft = drafts[candidate.filename];
                      const diffSummary = draft?.diff ?? candidate.diff;

                      return (
                        <li key={candidate.filename}>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFilename(candidate.filename)
                            }
                            aria-current={isSelected ? "true" : undefined}
                            className={cn(
                              "flex min-h-11 w-full flex-col gap-1.5 rounded-[var(--radius-control)] border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
                              isSelected
                                ? "border-accent bg-band/70"
                                : "border-border bg-surface hover:border-accent/60 hover:bg-band/40",
                            )}
                          >
                            <span className="break-all font-mono text-xs font-semibold text-ink">
                              {candidate.target ?? candidate.filename}
                            </span>
                            {candidate.target ? (
                              <span className="truncate font-mono text-xs text-ink-muted">
                                {candidate.filename}
                              </span>
                            ) : null}
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {candidate.parseError ? (
                                <Badge variant="destructive">Malformed</Badge>
                              ) : (
                                <Badge
                                  variant={
                                    candidate.isNew ? "verified" : "secondary"
                                  }
                                >
                                  {candidate.isNew ? "New" : "Update"}
                                </Badge>
                              )}
                              {candidate.provenance ? (
                                <Badge
                                  variant={getTierBadgeVariant(
                                    candidate.provenance.sourceTier,
                                  )}
                                >
                                  {candidate.provenance.sourceTier}
                                </Badge>
                              ) : null}
                              {!candidate.parseError ? (
                                <span className="ml-auto font-mono text-xs tabular-nums text-ink-muted">
                                  <span className="text-status-ok">
                                    +{diffSummary.added}
                                  </span>{" "}
                                  /{" "}
                                  <span className="text-status-alert">
                                    -{diffSummary.removed}
                                  </span>
                                </span>
                              ) : null}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </aside>

            <section className="min-w-0 flex-1 space-y-6">
              {selectedCandidate && activeDraft ? (
                <>
                  {selectedCandidate.parseError ? (
                    <div
                      role="alert"
                      className="rounded-[var(--radius-container)] border border-[var(--status-alert)] bg-surface p-4"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle
                          aria-hidden="true"
                          className="mt-0.5 h-5 w-5 shrink-0 text-status-alert"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="text-sm font-semibold text-status-alert">
                            Malformed staging envelope
                          </p>
                          <p className="break-words font-mono text-xs text-ink">
                            {selectedCandidate.parseError}
                          </p>
                          <p className="text-xs text-ink-muted">
                            Fix the file in{" "}
                            <code className="font-mono">
                              src/site/content/_staging/
                            </code>{" "}
                            or reject it below.
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <div className="rounded-[var(--radius-container)] border border-border bg-surface p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-2">
                        <h2 className="break-all font-mono text-base font-bold text-ink sm:text-lg">
                          {selectedCandidate.target ??
                            selectedCandidate.filename}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2">
                          {selectedCandidate.parseError ? (
                            <Badge variant="destructive">Malformed</Badge>
                          ) : (
                            <Badge
                              variant={
                                selectedCandidate.isNew
                                  ? "verified"
                                  : "secondary"
                              }
                            >
                              {selectedCandidate.isNew ? "New" : "Update"}
                            </Badge>
                          )}
                          {selectedCandidate.provenance ? (
                            <Badge
                              variant={getTierBadgeVariant(
                                selectedCandidate.provenance.sourceTier,
                              )}
                            >
                              {selectedCandidate.provenance.sourceTier}
                            </Badge>
                          ) : null}
                          <span className="font-mono text-xs text-ink-muted">
                            {selectedCandidate.filename}
                          </span>
                        </div>
                      </div>
                    </div>

                    {selectedCandidate.provenance ? (
                      <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-medium text-ink-muted">
                            Source publisher
                          </dt>
                          <dd className="mt-0.5 text-ink">
                            {selectedCandidate.provenance.sourceName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-ink-muted">
                            Retrieved date
                          </dt>
                          <dd className="mt-0.5 font-mono text-xs tabular-nums text-ink">
                            {selectedCandidate.provenance.retrievedAt ??
                              "Not recorded"}
                          </dd>
                        </div>
                        {selectedCandidate.provenance.sourceUrl ? (
                          <div className="sm:col-span-2">
                            <dt className="text-xs font-medium text-ink-muted">
                              Source URL
                            </dt>
                            <dd className="mt-0.5">
                              {isSafeHttpUrl(
                                selectedCandidate.provenance.sourceUrl,
                              ) ? (
                                <a
                                  href={selectedCandidate.provenance.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-11 items-center gap-1.5 break-all text-sm text-accent underline decoration-border hover:text-[var(--accent-hover)]"
                                >
                                  <span>
                                    {selectedCandidate.provenance.sourceUrl}
                                  </span>
                                  <ExternalLink
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                </a>
                              ) : (
                                <span className="break-all font-mono text-xs text-ink">
                                  {selectedCandidate.provenance.sourceUrl}
                                </span>
                              )}
                            </dd>
                          </div>
                        ) : null}
                        {selectedCandidate.provenance.excerpt ? (
                          <div className="sm:col-span-2">
                            <dt className="text-xs font-medium text-ink-muted">
                              Supporting excerpt
                            </dt>
                            <dd className="mt-1">
                              <blockquote className="rounded-[var(--radius-control)] border border-border bg-band/50 px-3.5 py-2.5 text-sm leading-relaxed text-ink">
                                &ldquo;{selectedCandidate.provenance.excerpt}
                                &rdquo;
                              </blockquote>
                            </dd>
                          </div>
                        ) : null}
                      </dl>
                    ) : null}

                    {selectedCandidate.notes ||
                    selectedCandidate.stagedBy ||
                    selectedCandidate.stagedAt ? (
                      <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                        {selectedCandidate.notes ? (
                          <div>
                            <p className="text-xs font-medium text-ink-muted">
                              Staging notes
                            </p>
                            <p className="mt-0.5 text-ink">
                              {selectedCandidate.notes}
                            </p>
                          </div>
                        ) : null}
                        {selectedCandidate.stagedBy ||
                        selectedCandidate.stagedAt ? (
                          <p className="font-mono text-xs text-ink-muted">
                            {selectedCandidate.stagedBy
                              ? `Staged by ${selectedCandidate.stagedBy}`
                              : "Staged"}
                            {selectedCandidate.stagedAt
                              ? ` · ${selectedCandidate.stagedAt}`
                              : ""}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="rounded-[var(--radius-container)] border border-border bg-surface p-5">
                    <Tabs
                      value={activeTab}
                      onValueChange={(value) =>
                        setActiveTab(value as "diff" | "editor")
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <TabsList>
                          <TabsTrigger
                            value="diff"
                            className="min-h-11 gap-2 px-4"
                          >
                            <FileDiff aria-hidden="true" className="h-4 w-4" />
                            <span>Diff</span>
                            <span className="font-mono text-xs tabular-nums">
                              +{activeDraft.diff.added} / -
                              {activeDraft.diff.removed}
                            </span>
                          </TabsTrigger>
                          <TabsTrigger
                            value="editor"
                            className="min-h-11 gap-2 px-4"
                          >
                            <FileCode2 aria-hidden="true" className="h-4 w-4" />
                            <span>Editor</span>
                            {activeDraft.validation.valid ? (
                              <Badge variant="verified">Valid</Badge>
                            ) : (
                              <Badge variant="destructive">
                                {activeDraft.validation.errors.length}{" "}
                                {activeDraft.validation.errors.length === 1
                                  ? "error"
                                  : "errors"}
                              </Badge>
                            )}
                          </TabsTrigger>
                        </TabsList>

                        {isValidatingSelected ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted">
                            <Loader2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 animate-spin"
                            />
                            Validating…
                          </span>
                        ) : null}
                      </div>

                      <TabsContent value="diff">
                        {activeDraft.diff.isIdentical ? (
                          <p className="rounded-[var(--radius-control)] border border-border bg-band/40 px-4 py-3 text-sm text-ink-muted">
                            Proposed content is identical to the current file.
                          </p>
                        ) : (
                          <>
                            <div className="hidden overflow-x-auto rounded-[var(--radius-control)] border border-border lg:block">
                              <div className="grid grid-cols-2 border-b border-border bg-band text-xs font-medium text-ink-muted">
                                <div className="border-r border-border px-3 py-2">
                                  Current
                                </div>
                                <div className="px-3 py-2">Proposed</div>
                              </div>
                              <div className="max-h-[32rem] overflow-y-auto font-mono text-xs leading-relaxed">
                                {sideBySideRows.map((row) => (
                                  <div
                                    key={row.key}
                                    className="grid grid-cols-2 border-b border-border/50 last:border-b-0"
                                  >
                                    <div
                                      className={cn(
                                        "flex border-r border-border px-2 py-0.5",
                                        row.left?.kind === "removed" &&
                                          "bg-status-alert/10 text-status-alert",
                                        !row.left && "bg-band/30",
                                      )}
                                    >
                                      <span className="w-10 shrink-0 select-none pr-2 text-right tabular-nums text-ink-muted">
                                        {row.left?.oldLineNumber ?? ""}
                                      </span>
                                      <span className="min-w-0 whitespace-pre-wrap break-all">
                                        {row.left
                                          ? `${row.left.kind === "removed" ? "-" : " "} ${row.left.text}`
                                          : ""}
                                      </span>
                                    </div>
                                    <div
                                      className={cn(
                                        "flex px-2 py-0.5",
                                        row.right?.kind === "added" &&
                                          "bg-status-ok/10 text-status-ok",
                                        !row.right && "bg-band/30",
                                      )}
                                    >
                                      <span className="w-10 shrink-0 select-none pr-2 text-right tabular-nums text-ink-muted">
                                        {row.right?.newLineNumber ?? ""}
                                      </span>
                                      <span className="min-w-0 whitespace-pre-wrap break-all">
                                        {row.right
                                          ? `${row.right.kind === "added" ? "+" : " "} ${row.right.text}`
                                          : ""}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="overflow-x-auto rounded-[var(--radius-control)] border border-border lg:hidden">
                              <div className="max-h-[28rem] overflow-y-auto font-mono text-xs leading-relaxed">
                                {activeDraft.diff.lines.map((line) => (
                                  <div
                                    key={`${line.kind}-${line.oldLineNumber ?? "n"}-${line.newLineNumber ?? "n"}`}
                                    className={cn(
                                      "flex border-b border-border/50 px-2 py-0.5 last:border-b-0",
                                      line.kind === "added" &&
                                        "bg-status-ok/10 text-status-ok",
                                      line.kind === "removed" &&
                                        "bg-status-alert/10 text-status-alert",
                                    )}
                                  >
                                    <span className="w-9 shrink-0 select-none pr-2 text-right tabular-nums text-ink-muted">
                                      {line.newLineNumber ??
                                        line.oldLineNumber ??
                                        ""}
                                    </span>
                                    <span className="min-w-0 whitespace-pre-wrap break-all">
                                      {line.kind === "added"
                                        ? "+"
                                        : line.kind === "removed"
                                          ? "-"
                                          : " "}{" "}
                                      {line.text}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </TabsContent>

                      <TabsContent value="editor">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                              htmlFor="review-editor-textarea"
                              className="text-xs font-medium text-ink-muted"
                            >
                              Proposed file contents (
                              {selectedCandidate.format ?? "raw"})
                            </label>
                            {activeDraft.isDirty ? (
                              <span className="font-mono text-xs text-status-warn">
                                Unsaved edits
                              </span>
                            ) : null}
                          </div>

                          <textarea
                            id="review-editor-textarea"
                            value={activeDraft.rawText}
                            onChange={(event) =>
                              handleEditorChange(
                                selectedCandidate,
                                event.target.value,
                              )
                            }
                            disabled={Boolean(selectedCandidate.parseError)}
                            spellCheck={false}
                            rows={16}
                            className="w-full rounded-[var(--radius-control)] border border-input bg-card p-3 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] disabled:cursor-not-allowed disabled:opacity-60"
                          />

                          {activeDraft.validation.errors.length > 0 ? (
                            <div
                              role="alert"
                              className="rounded-[var(--radius-control)] border border-[var(--status-alert)] bg-band/40 p-3.5"
                            >
                              <p className="text-xs font-semibold text-status-alert">
                                Validation errors (
                                {activeDraft.validation.errors.length})
                              </p>
                              <ul className="mt-2 space-y-1 text-xs text-ink">
                                {activeDraft.validation.errors.map((issue) => (
                                  <li
                                    key={`${issue.path}:${issue.message}`}
                                    className="flex flex-wrap gap-1.5"
                                  >
                                    <code className="font-mono font-semibold text-status-alert">
                                      {issue.path}
                                    </code>
                                    <span>{issue.message}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : (
                            <p className="inline-flex items-center gap-1.5 text-xs text-status-ok">
                              <CheckCircle2
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                              Payload matches target collection schema.
                            </p>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 rounded-[var(--radius-container)] border border-border bg-surface p-4">
                    <Button
                      variant="outline"
                      className="min-h-11 px-4"
                      onClick={() => setRejectDialogOpen(true)}
                      disabled={busyAction !== null}
                    >
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      className="min-h-11 px-5"
                      onClick={() => void handleApprove()}
                      disabled={!canApprove}
                    >
                      {busyAction === "approve" ? (
                        <Loader2
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin"
                        />
                      ) : (
                        <Check aria-hidden="true" className="h-4 w-4" />
                      )}
                      Approve &amp; Write
                    </Button>
                  </div>

                  <Dialog
                    open={rejectDialogOpen}
                    onOpenChange={setRejectDialogOpen}
                  >
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reject staged candidate?</DialogTitle>
                        <DialogDescription>
                          This permanently deletes{" "}
                          <code className="font-mono text-xs text-ink">
                            {selectedCandidate.filename}
                          </code>{" "}
                          from{" "}
                          <code className="font-mono text-xs text-ink">
                            src/site/content/_staging/
                          </code>
                          . Production content will not be modified.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose asChild>
                          <Button
                            variant="outline"
                            className="min-h-11 px-4"
                            disabled={busyAction !== null}
                          >
                            Cancel
                          </Button>
                        </DialogClose>
                        <Button
                          variant="destructive"
                          className="min-h-11 px-4"
                          onClick={() => void handleConfirmReject()}
                          disabled={busyAction !== null}
                        >
                          {busyAction === "reject" ? (
                            <Loader2
                              aria-hidden="true"
                              className="h-4 w-4 animate-spin"
                            />
                          ) : (
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          )}
                          Confirm Reject
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </>
              ) : (
                <div className="rounded-[var(--radius-container)] border border-border bg-surface p-8 text-center text-sm text-ink-muted">
                  Select a staged candidate from the queue to inspect its
                  provenance and diff.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
