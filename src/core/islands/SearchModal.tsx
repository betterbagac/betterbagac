import { type Lang, tChrome } from "@core/i18n/chrome";
import { Badge } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@core/islands/ui/dialog";
import { Input } from "@core/islands/ui/input";
import { cn } from "@core/lib/cn";
import { type SearchEntry, searchServices } from "@core/lib/search";
import { ExternalLink, Search, X } from "lucide-react";
import * as React from "react";

export interface SearchModalProps {
  lang: Lang;
  entries: SearchEntry[];
  categories: Array<{ id: string; name: string }>;
  triggerVariant?: "hero" | "compact";
  placeholder?: string;
}

function isTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function localizedEntryText(
  entry: SearchEntry,
  lang: Lang,
  field: "title" | "desc",
): string {
  if (field === "title") {
    return lang === "fil"
      ? entry.titleFil || entry.titleEn
      : entry.titleEn || entry.titleFil;
  }
  return lang === "fil"
    ? entry.descFil || entry.descEn
    : entry.descEn || entry.descFil;
}

const heroResultLimit = 10;

export function SearchModal({
  lang,
  entries,
  categories,
  triggerVariant = "compact",
  placeholder,
}: SearchModalProps) {
  const isHero = triggerVariant === "hero";
  const [open, setOpen] = React.useState(false);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const heroContainerRef = React.useRef<HTMLDivElement>(null);
  const resultRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);
  const suppressFocusOpenRef = React.useRef(false);

  const resolvedPlaceholder =
    placeholder ?? tChrome(lang, "search.placeholder");

  const results = React.useMemo(
    () =>
      searchServices(
        entries,
        query,
        activeCategory === "all" ? undefined : activeCategory,
      ),
    [activeCategory, entries, query],
  );
  const visibleResults = isHero ? results.slice(0, heroResultLimit) : results;
  const resultsListId = isHero
    ? "hero-search-results"
    : "search-dialog-results";
  const activeOptionIndex =
    visibleResults.length === 0
      ? 0
      : Math.min(activeIndex, visibleResults.length - 1);
  const activeOptionId =
    isHero && panelOpen && visibleResults.length > 0
      ? `${resultsListId}-option-${activeOptionIndex}`
      : undefined;

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTextInput(event.target)
      ) {
        return;
      }
      event.preventDefault();
      if (isHero) {
        inputRef.current?.focus();
      } else {
        setOpen(true);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [isHero]);

  React.useEffect(() => {
    if (!isHero || !panelOpen) return;
    const handlePointerDown = (event: Event) => {
      if (
        event.target instanceof Node &&
        heroContainerRef.current?.contains(event.target)
      ) {
        return;
      }
      setPanelOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPanelOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("click", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("click", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isHero, panelOpen]);

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setActiveCategory("all");
      setActiveIndex(0);
      setPanelOpen(false);
    }
  }, []);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && isHero && panelOpen) {
      event.preventDefault();
      setPanelOpen(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isHero && !panelOpen) {
        setPanelOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((index) =>
          visibleResults.length === 0 ? 0 : (index + 1) % visibleResults.length,
        );
      }
      return;
    }
    if (event.key === "ArrowUp") {
      if (isHero && !panelOpen) return;
      event.preventDefault();
      setActiveIndex((index) =>
        visibleResults.length === 0
          ? 0
          : (index - 1 + visibleResults.length) % visibleResults.length,
      );
      return;
    }
    if (event.key === "Enter" && visibleResults.length > 0) {
      event.preventDefault();
      resultRefs.current[activeOptionIndex]?.click();
    }
  };

  const chipClass = (selected: boolean) =>
    cn(
      "inline-flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
      selected
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-transparent text-ink-muted hover:border-accent hover:text-accent",
    );

  const resultsPanel =
    results.length === 0 ? (
      <div className="rounded-[var(--radius-container)] border border-border bg-band/40 px-4 py-6 text-center">
        <p className="text-sm font-medium text-ink">
          {tChrome(lang, "search.noResults")}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {tChrome(lang, "search.noResultsHint")}
        </p>
      </div>
    ) : (
      <ul
        id={resultsListId}
        // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA listbox pattern for the search results list.
        role="listbox"
        aria-label={tChrome(lang, "search.title")}
        className={cn(
          "space-y-1.5",
          !isHero && "max-h-80 overflow-y-auto pr-1",
        )}
      >
        {visibleResults.map((entry, index) => {
          const isExternal = Boolean(entry.externalUrl);
          const href = isExternal
            ? entry.externalUrl
            : lang === "fil"
              ? entry.hrefFil
              : entry.hrefEn;
          const isActive = index === activeOptionIndex;
          const optionId = `${resultsListId}-option-${index}`;
          const title = localizedEntryText(entry, lang, "title");
          const description = localizedEntryText(entry, lang, "desc");

          return (
            // biome-ignore lint/a11y/useFocusableInteractive: Combobox options are navigated via aria-activedescendant.
            <li
              key={`${entry.slug}-${entry.categoryId}`}
              id={optionId}
              // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA option inside the results listbox.
              role="option"
              aria-selected={isActive}
            >
              <a
                ref={(node) => {
                  resultRefs.current[index] = node;
                }}
                href={href}
                {...(isExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                data-active={isActive ? "true" : "false"}
                aria-current={isActive ? "true" : undefined}
                onFocus={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  "block rounded-[var(--radius-control)] border px-3 py-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
                  isActive
                    ? "border-accent bg-band/60"
                    : "border-border bg-card hover:border-accent",
                )}
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {title}
                  </span>
                  {isExternal ? (
                    <ExternalLink
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                    />
                  ) : null}
                  {entry.isOnline ? (
                    <Badge variant="secondary">
                      {tChrome(lang, "search.online")}
                    </Badge>
                  ) : null}
                  {isExternal ? (
                    <>
                      <Badge variant="outline">Filipizen</Badge>
                      <Badge variant="outline">
                        {tChrome(lang, "search.external")}
                      </Badge>
                    </>
                  ) : null}
                  {entry.isPartial ? (
                    <Badge variant="outline">
                      {tChrome(lang, "service.partialBadge")}
                    </Badge>
                  ) : null}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-muted">
                  {description}
                </span>
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span>{entry.office}</span>
                  {entry.categoryNameEn ? (
                    <span>
                      {lang === "fil"
                        ? (entry.categoryNameFil ?? entry.categoryNameEn)
                        : entry.categoryNameEn}
                    </span>
                  ) : null}
                  {isExternal ? (
                    <span className="sr-only">
                      {tChrome(lang, "search.externalLabel")}
                    </span>
                  ) : null}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    );

  if (isHero) {
    return (
      <div ref={heroContainerRef} className="relative">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              ref={inputRef}
              value={query}
              role="combobox"
              onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setActiveIndex(0);
                setPanelOpen(
                  nextQuery.trim().length > 0 || activeCategory !== "all",
                );
              }}
              onFocus={() => {
                if (suppressFocusOpenRef.current) return;
                if (query.trim().length > 0 || activeCategory !== "all") {
                  setPanelOpen(true);
                }
              }}
              onClick={() => {
                if (query.trim().length > 0 || activeCategory !== "all") {
                  setPanelOpen(true);
                }
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={resolvedPlaceholder}
              aria-label={tChrome(lang, "search.ariaLabel")}
              aria-expanded={panelOpen}
              aria-controls={resultsListId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              autoComplete="off"
              className={cn(
                "min-h-[44px] pl-9 text-base sm:text-sm",
                query ? "pr-11" : "pr-3 sm:pr-14",
              )}
            />
            {query ? (
              <button
                type="button"
                aria-label={tChrome(lang, "search.clear")}
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  setPanelOpen(false);
                  suppressFocusOpenRef.current = true;
                  inputRef.current?.focus();
                  suppressFocusOpenRef.current = false;
                }}
                className="absolute right-1.5 top-1/2 inline-flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-colors duration-150 hover:bg-band hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center rounded-[var(--radius-stamp)] border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-ink-muted sm:inline-flex">
                /
              </kbd>
            )}
          </div>
          <select
            value={activeCategory}
            onChange={(event) => {
              const nextCategory = event.target.value;
              setActiveCategory(nextCategory);
              setActiveIndex(0);
              setPanelOpen(query.trim().length > 0 || nextCategory !== "all");
            }}
            aria-label={tChrome(lang, "search.categoryFilter")}
            className="min-h-[44px] w-full rounded-[var(--radius-control)] border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] sm:w-auto"
          >
            <option value="all">{tChrome(lang, "search.allCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {panelOpen ? (
          <section
            aria-label={tChrome(lang, "search.title")}
            className="absolute left-0 right-0 top-[calc(100%+0.375rem)] z-40 max-h-[min(75vh,28rem)] overflow-y-auto rounded-[var(--radius-container)] border border-border bg-popover p-3 shadow-[var(--shadow-overlay)]"
          >
            <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
              {tChrome(lang, "search.results", { count: results.length })}
            </p>
            {resultsPanel}
          </section>
        ) : null}
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="default"
          className="gap-2"
          aria-label={tChrome(lang, "search.open")}
        >
          <span className="font-medium">{tChrome(lang, "search.open")}</span>
          <kbd className="rounded-[var(--radius-stamp)] border border-border px-1.5 py-0.5 font-mono text-xs text-ink-muted">
            /
          </kbd>
        </Button>
      </DialogTrigger>

      <DialogContent
        className="max-w-xl"
        closeLabel={tChrome(lang, "common.close")}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{tChrome(lang, "search.title")}</DialogTitle>
          <DialogDescription className="sr-only">
            {resolvedPlaceholder}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="relative">
            <Input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={resolvedPlaceholder}
              aria-label={tChrome(lang, "search.ariaLabel")}
              autoComplete="off"
              className={query ? "pr-10" : undefined}
            />
            {query ? (
              <button
                type="button"
                aria-label={tChrome(lang, "search.clear")}
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] text-ink-muted transition-colors duration-150 hover:bg-band hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <fieldset
            className="flex flex-nowrap gap-1.5 overflow-x-auto border-0 p-0 pb-1"
            aria-label={tChrome(lang, "search.categoryFilter")}
          >
            <button
              type="button"
              className={chipClass(activeCategory === "all")}
              aria-pressed={activeCategory === "all"}
              onClick={() => {
                setActiveCategory("all");
                setActiveIndex(0);
              }}
            >
              {tChrome(lang, "search.allCategories")}
            </button>
            {categories.map((category) => {
              const selected = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={chipClass(selected)}
                  aria-pressed={selected}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setActiveIndex(0);
                  }}
                >
                  {category.name}
                </button>
              );
            })}
          </fieldset>

          <p className="text-xs text-ink-muted" aria-live="polite">
            {tChrome(lang, "search.results", { count: results.length })}
          </p>

          {resultsPanel}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SearchModal;
