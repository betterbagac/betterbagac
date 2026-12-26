import { type Lang, tChrome } from "@core/i18n/chrome";
import { Badge, type BadgeVariant } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import { Input } from "@core/islands/ui/input";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@core/islands/ui/popover";
import {
  CIVIC_FACT_SELECTOR,
  type CivicFactPayload,
  parseCivicFact,
} from "@core/lib/civic-fact";
import { cn } from "@core/lib/cn";
import {
  buildEditUrl,
  buildHistoryUrl,
  buildIssueUrl,
  buildMailtoFallback,
  formatCitation,
  type RepoRef,
} from "@core/lib/github";
import { Check, ChevronDown, Copy, ExternalLink } from "lucide-react";
import * as React from "react";

export interface CivicFactPopoverProps {
  lang: Lang;
  repo: RepoRef;
  volunteerEmail: string;
  pageUrl?: string;
}

type OpenedBy = "focus" | "click" | "hover";
type CopyStatus = "idle" | "copied" | "failed";

interface ActiveFact {
  trigger: HTMLElement;
  payload: CivicFactPayload;
}

interface AnchorPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

const HOVER_CLOSE_DELAY_MS = 180;

const linkClasses =
  "inline-flex min-h-[40px] items-center justify-between gap-2 rounded-[var(--radius-control)] border border-primary bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-colors duration-150 hover:border-[var(--primary-hover)] hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

const compactLinkClasses =
  "inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-transparent px-2 py-1 text-xs font-medium text-ink-muted transition-colors duration-150 hover:border-accent hover:bg-band hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]";

const tierBadgeVariant: Record<CivicFactPayload["sourceTier"], BadgeVariant> = {
  "primary-official": "verified",
  "official-social": "secondary",
  "news-civic": "outline",
  "folklore-historical": "warning",
  "unverified-legacy": "warning",
};

function findTrigger(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const match = target.closest(CIVIC_FACT_SELECTOR);
  return match instanceof HTMLElement ? match : null;
}

function isInsidePopover(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest("[data-civic-fact-popover]"))
  );
}

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

async function writeClipboardText(text: string): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof navigator.clipboard.writeText !== "function"
  ) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function CivicFactPopover({
  lang,
  repo,
  volunteerEmail,
  pageUrl = "",
}: CivicFactPopoverProps) {
  const [active, setActive] = React.useState<ActiveFact | null>(null);
  const [open, setOpen] = React.useState(false);
  const [position, setPosition] = React.useState<AnchorPosition>({
    top: 0,
    left: 0,
    width: 1,
    height: 1,
  });
  const [copyStatus, setCopyStatus] = React.useState<CopyStatus>("idle");

  const activeRef = React.useRef<ActiveFact | null>(null);
  const openRef = React.useRef(false);
  const openedByRef = React.useRef<OpenedBy | null>(null);
  const lastTriggerRef = React.useRef<HTMLElement | null>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const pointerDownTriggerRef = React.useRef<HTMLElement | null>(null);
  const popoverId = React.useId();

  const syncTriggerAttributes = React.useCallback(
    (trigger: HTMLElement, expanded: boolean) => {
      trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
      if (expanded) {
        trigger.setAttribute("aria-controls", popoverId);
      } else {
        trigger.removeAttribute("aria-controls");
      }
    },
    [popoverId],
  );

  const cancelScheduledClose = React.useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const updatePosition = React.useCallback((trigger: HTMLElement) => {
    const rect = trigger.getBoundingClientRect();
    setPosition({
      top: rect.top,
      left: rect.left,
      width: Math.max(rect.width, 1),
      height: Math.max(rect.height, 1),
    });
  }, []);

  const clearActive = React.useCallback(() => {
    cancelScheduledClose();
    const current = activeRef.current;
    if (current) {
      syncTriggerAttributes(current.trigger, false);
    }
    activeRef.current = null;
    setActive(null);
    openRef.current = false;
    setOpen(false);
    openedByRef.current = null;
    setCopyStatus("idle");
  }, [cancelScheduledClose, syncTriggerAttributes]);

  const closePopover = React.useCallback(() => {
    clearActive();
  }, [clearActive]);

  const openTrigger = React.useCallback(
    (trigger: HTMLElement, source: OpenedBy) => {
      const payload = parseCivicFact(trigger.getAttribute("data-civic-fact"));
      if (!payload) return;

      cancelScheduledClose();
      const previous = activeRef.current;
      const sameTrigger = previous?.trigger === trigger;
      if (previous && !sameTrigger) {
        syncTriggerAttributes(previous.trigger, false);
      }
      if (!sameTrigger) {
        setCopyStatus("idle");
      }

      const next: ActiveFact = { trigger, payload };
      activeRef.current = next;
      lastTriggerRef.current = trigger;
      setActive(next);
      if (!openRef.current || !sameTrigger) {
        openedByRef.current = source;
      }
      syncTriggerAttributes(trigger, true);
      openRef.current = true;
      setOpen(true);
      updatePosition(trigger);
    },
    [cancelScheduledClose, syncTriggerAttributes, updatePosition],
  );

  const scheduleHoverClose = React.useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (openedByRef.current === "hover") {
        clearActive();
      }
    }, HOVER_CLOSE_DELAY_MS);
  }, [cancelScheduledClose, clearActive]);

  React.useEffect(() => {
    if (!open || !active) return;
    const trigger = active.trigger;
    const syncPosition = () => updatePosition(trigger);
    syncPosition();
    window.addEventListener("resize", syncPosition);
    window.addEventListener("scroll", syncPosition, true);
    return () => {
      window.removeEventListener("resize", syncPosition);
      window.removeEventListener("scroll", syncPosition, true);
    };
  }, [open, active, updatePosition]);

  React.useEffect(() => {
    const handlePointerDown = (event: Event) => {
      const trigger = findTrigger(event.target);
      if (trigger) {
        pointerDownTriggerRef.current = trigger;
        return;
      }
      if (isInsidePopover(event.target)) return;
      if (openRef.current) closePopover();
    };

    const handlePointerUp = () => {
      pointerDownTriggerRef.current = null;
    };

    const handleClick = (event: MouseEvent) => {
      const trigger = findTrigger(event.target);
      if (trigger) {
        const isCurrent =
          openRef.current && activeRef.current?.trigger === trigger;
        if (isCurrent) {
          if (openedByRef.current === "click") {
            closePopover();
          } else {
            openedByRef.current = "click";
            openTrigger(trigger, "click");
          }
        } else {
          openTrigger(trigger, "click");
        }
        return;
      }
      if (isInsidePopover(event.target)) return;
      if (openRef.current) closePopover();
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (!openRef.current) return;
      const target = event.target;
      const activeTrigger = activeRef.current?.trigger ?? null;
      if (target instanceof Node && activeTrigger?.contains(target)) return;
      if (isInsidePopover(target)) return;
      closePopover();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const trigger = findTrigger(event.target);
      const isActivationKey =
        event.key === "Enter" ||
        event.key === " " ||
        event.key === "Spacebar" ||
        event.code === "Space";
      if (trigger && isActivationKey) {
        if (isTextInput(event.target)) return;
        if (!(openRef.current && activeRef.current?.trigger === trigger)) {
          event.preventDefault();
          openTrigger(trigger, "focus");
        }
        return;
      }

      if (event.key === "Escape" && openRef.current) {
        event.preventDefault();
        const returnTarget = lastTriggerRef.current;
        closePopover();
        if (returnTarget?.isConnected) {
          returnTarget.focus();
        }
        return;
      }

      if (
        trigger &&
        event.key === "ArrowDown" &&
        activeRef.current?.trigger === trigger
      ) {
        event.preventDefault();
      }
    };

    const handlePointerOver = (event: Event) => {
      const pointerEvent = event as PointerEvent;
      if (
        typeof pointerEvent.pointerType === "string" &&
        pointerEvent.pointerType === "touch"
      ) {
        return;
      }
      if (
        event.type === "mouseover" &&
        typeof window.matchMedia === "function" &&
        !window.matchMedia("(hover: hover)").matches
      ) {
        return;
      }
      const trigger = findTrigger(event.target);
      if (trigger) {
        if (openRef.current && activeRef.current?.trigger === trigger) {
          cancelScheduledClose();
          return;
        }
        openTrigger(trigger, "hover");
        return;
      }
      if (isInsidePopover(event.target)) {
        cancelScheduledClose();
      }
    };

    const handlePointerOut = (event: Event) => {
      const pointerEvent = event as PointerEvent;
      if (
        typeof pointerEvent.pointerType === "string" &&
        pointerEvent.pointerType === "touch"
      ) {
        return;
      }
      if (openedByRef.current !== "hover") return;

      const related = (event as MouseEvent).relatedTarget;
      const trigger = findTrigger(event.target);
      if (trigger) {
        if (
          related &&
          (trigger.contains(related as Node) || isInsidePopover(related))
        ) {
          return;
        }
        if (openRef.current && activeRef.current?.trigger === trigger) {
          scheduleHoverClose();
        }
        return;
      }
      if (isInsidePopover(event.target)) {
        if (related && isInsidePopover(related)) return;
        scheduleHoverClose();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("mouseup", handlePointerUp);
    document.addEventListener("click", handleClick);
    document.addEventListener("focus", handleFocusIn, true);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerover", handlePointerOver);
    document.addEventListener("mouseover", handlePointerOver);
    document.addEventListener("pointerout", handlePointerOut);
    document.addEventListener("mouseout", handlePointerOut);

    return () => {
      cancelScheduledClose();
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseup", handlePointerUp);
      document.removeEventListener("click", handleClick);
      document.removeEventListener("focus", handleFocusIn, true);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("mouseover", handlePointerOver);
      document.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("mouseout", handlePointerOut);
    };
  }, [cancelScheduledClose, closePopover, openTrigger, scheduleHoverClose]);

  async function handleCopyCitation() {
    if (!active) return;
    const citation = formatCitation(active.payload);
    const copied = await writeClipboardText(citation);
    setCopyStatus(copied ? "copied" : "failed");
  }

  const payload = active?.payload ?? null;
  const openInNewTabLabel = tChrome(lang, "common.openInNewTab");
  const isPending = payload?.sourceTier === "unverified-legacy";
  const recordId =
    payload?.recordId ?? payload?.filePath ?? payload?.sourceName ?? "";
  const currentValue = payload?.value ?? payload?.label;
  const reportIssueUrl = payload
    ? buildIssueUrl(repo, {
        template: "data-correction.yml",
        recordId,
        pageUrl,
        currentValue,
        sourceUrl: payload.sourceUrl,
      })
    : "";
  const mailtoUrl = payload
    ? buildMailtoFallback(volunteerEmail, {
        recordId,
        pageUrl,
        currentValue,
        sourceUrl: payload.sourceUrl,
      })
    : "";
  const editUrl =
    payload?.filePath && repo ? buildEditUrl(repo, payload.filePath) : null;
  const historyUrl =
    payload?.filePath && repo ? buildHistoryUrl(repo, payload.filePath) : null;
  const copyLabel =
    copyStatus === "copied"
      ? tChrome(lang, "civicFact.copied")
      : copyStatus === "failed"
        ? tChrome(lang, "civicFact.copyFailed")
        : tChrome(lang, "civicFact.copyCitation");
  const retrievedLabel = payload?.retrievedAt
    ? tChrome(lang, "civicFact.retrieved", { date: payload.retrievedAt })
    : payload
      ? tChrome(lang, "civicFact.noDate")
      : "";

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) closePopover();
      }}
    >
      <PopoverAnchor asChild>
        <span
          aria-hidden="true"
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            width: position.width,
            height: position.height,
            pointerEvents: "none",
          }}
        />
      </PopoverAnchor>

      {open && payload ? (
        <PopoverContent
          id={popoverId}
          role="dialog"
          aria-label={tChrome(lang, "civicFact.source")}
          data-civic-fact-popover="true"
          collisionPadding={{ top: 84, right: 12, bottom: 12, left: 12 }}
          onOpenAutoFocus={(event) => {
            if (openedByRef.current === "hover") {
              event.preventDefault();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
          }}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            closePopover();
          }}
          onInteractOutside={(event) => {
            event.preventDefault();
          }}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={tierBadgeVariant[payload.sourceTier]}>
                {tChrome(lang, `civicFact.tier.${payload.sourceTier}`)}
              </Badge>
              {isPending ? (
                <span className="text-xs font-medium text-[var(--status-warn)]">
                  {tChrome(lang, "civicFact.sourcePending")}
                </span>
              ) : null}
            </div>

            {payload.label || payload.value ? (
              <div className="space-y-0.5">
                {payload.label ? (
                  <p className="font-display text-base font-semibold text-ink">
                    {payload.label}
                  </p>
                ) : null}
                {payload.value ? (
                  <p className="font-mono text-sm tabular-nums text-ink">
                    {payload.value}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1 text-xs">
              <p className="break-words text-ink">
                <span className="font-medium text-ink-muted">
                  {tChrome(lang, "civicFact.source")}:{" "}
                </span>
                {payload.sourceName}
              </p>
              <p className="text-ink">{retrievedLabel}</p>
            </div>

            {payload.excerpt ? (
              <p className="border-l-2 border-border pl-2 text-xs italic leading-relaxed text-ink-muted">
                {payload.excerpt}
              </p>
            ) : null}

            <div className="flex flex-wrap items-stretch gap-2">
              {payload.sourceUrl ? (
                <a
                  href={payload.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(linkClasses, "flex-1")}
                  title={payload.sourceUrl}
                >
                  <span>{tChrome(lang, "civicFact.verifySource")}</span>
                  <ExternalLink
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span className="sr-only">{openInNewTabLabel}</span>
                </a>
              ) : null}

              <Button
                variant="outline"
                size="sm"
                className="h-auto min-h-[40px] flex-1 justify-between px-3 py-2"
                onClick={handleCopyCitation}
              >
                <span>{copyLabel}</span>
                {copyStatus === "copied" ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Copy aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                )}
              </Button>
            </div>

            {copyStatus === "failed" ? (
              <Input
                readOnly
                value={formatCitation(payload)}
                aria-label={tChrome(lang, "civicFact.copyCitation")}
                onFocus={(event) => event.currentTarget.select()}
                className="font-mono text-xs"
              />
            ) : null}

            <details
              key={`${payload.recordId ?? ""}:${payload.filePath ?? ""}:${payload.sourceName}`}
              className="group border-t border-border pt-2.5"
            >
              <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between gap-2 rounded-[var(--radius-control)] px-1 text-xs font-medium text-ink transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] [&::-webkit-details-marker]:hidden">
                <span>{tChrome(lang, "civicFact.contributeToggle")}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-open:rotate-180"
                />
              </summary>

              <div className="mt-2 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={reportIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={compactLinkClasses}
                    title={tChrome(lang, "wiki.reportOnGitHub")}
                  >
                    <span>{tChrome(lang, "civicFact.reportIssue")}</span>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0"
                    />
                    <span className="sr-only">{openInNewTabLabel}</span>
                  </a>

                  {editUrl ? (
                    <a
                      href={editUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={compactLinkClasses}
                      title={tChrome(lang, "wiki.editOnGitHub")}
                    >
                      <span>{tChrome(lang, "civicFact.editSource")}</span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className="sr-only">{openInNewTabLabel}</span>
                    </a>
                  ) : null}

                  {historyUrl ? (
                    <a
                      href={historyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={compactLinkClasses}
                      title={tChrome(lang, "wiki.viewHistoryOnGitHub")}
                    >
                      <span>{tChrome(lang, "civicFact.viewHistory")}</span>
                      <ExternalLink
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      <span className="sr-only">{openInNewTabLabel}</span>
                    </a>
                  ) : null}
                </div>

                <div className="space-y-1 text-xs">
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-1 font-medium text-ink-muted underline-offset-2 hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                  >
                    {tChrome(lang, "civicFact.emailFallback", {
                      email: volunteerEmail,
                    })}
                  </a>
                  <p className="leading-relaxed text-ink-muted">
                    {tChrome(lang, "civicFact.emailFallbackHint", {
                      email: volunteerEmail,
                    })}
                  </p>
                </div>

                {payload.filePath ? (
                  <p
                    className="truncate font-mono text-xs leading-relaxed text-ink-muted"
                    title={tChrome(lang, "wiki.sourceFile", {
                      path: payload.filePath,
                    })}
                  >
                    {tChrome(lang, "wiki.sourceFile", {
                      path: payload.filePath,
                    })}
                  </p>
                ) : null}
              </div>
            </details>
          </div>
        </PopoverContent>
      ) : null}
    </Popover>
  );
}

export default CivicFactPopover;
