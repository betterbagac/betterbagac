import { type Lang, tChrome } from "@core/i18n/chrome";
import { Badge } from "@core/islands/ui/badge";
import { Button } from "@core/islands/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@core/islands/ui/dialog";
import { Input } from "@core/islands/ui/input";
import { cn } from "@core/lib/cn";
import {
  getSearchSuggestions,
  highlightMatch,
  isFastService,
  type SearchEntry,
  searchServices,
} from "@core/lib/search";
import {
  Banknote,
  Building2,
  Clock,
  ExternalLink,
  Folder,
  Search,
  X,
} from "lucide-react";
import * as React from "react";

export interface SearchModalProps {
  lang: Lang;
  entries: SearchEntry[];
  categories: Array<{ id: string; name: string }>;
  triggerVariant?: "hero" | "compact";
  placeholder?: string;
  popularSearches?: string[];
}

const RECENT_SEARCHES_KEY = "portal-recent-searches";
const MAX_RECENT_SEARCHES = 10;
const VISIBLE_RECENT_SEARCHES = 3;
const VISIBLE_POPULAR_SEARCHES = 4;
const HERO_RESULT_LIMIT = 10;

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

function localizedEntryOptional(
  entry: SearchEntry,
  lang: Lang,
  field: "fee" | "processingTime" | "office" | "category",
): string | undefined {
  if (field === "fee") {
    return lang === "fil"
      ? entry.feeFil || entry.feeEn
      : entry.feeEn || entry.feeFil;
  }
  if (field === "processingTime") {
    return lang === "fil"
      ? entry.processingTimeFil || entry.processingTimeEn
      : entry.processingTimeEn || entry.processingTimeFil;
  }
  if (field === "office") {
    return lang === "fil"
      ? entry.officeFil || entry.office
      : entry.office || entry.officeFil;
  }
  if (!entry.categoryNameEn && !entry.categoryNameFil) return undefined;
  return lang === "fil"
    ? (entry.categoryNameFil ?? entry.categoryNameEn)
    : (entry.categoryNameEn ?? entry.categoryNameFil);
}

function readRecentSearches(): string[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
      .map((item) => item.trim())
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

function writeRecentSearches(items: string[]): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      RECENT_SEARCHES_KEY,
      JSON.stringify(items.slice(0, MAX_RECENT_SEARCHES)),
    );
  } catch {
    return;
  }
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(Boolean(mediaQuery.matches));
    update();
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", update);
      return () => mediaQuery.removeEventListener("change", update);
    }
    if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(update);
      return () => mediaQuery.removeListener(update);
    }
    return;
  }, []);

  return isMobile;
}

export function SearchModal({
  lang,
  entries,
  categories,
  triggerVariant = "compact",
  placeholder,
  popularSearches = [],
}: SearchModalProps) {
  const isHero = triggerVariant === "hero";
  const isMobile = useIsMobileViewport();
  const [open, setOpen] = React.useState(false);
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const heroContainerRef = React.useRef<HTMLDivElement>(null);
  const resultRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);
  const suggestionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const suppressFocusOpenRef = React.useRef(false);
  const ignoreHeroFocusRef = React.useRef(false);

  const resolvedPlaceholder =
    placeholder ?? tChrome(lang, "search.placeholder");

  React.useEffect(() => {
    setRecentSearches(readRecentSearches());
  }, []);

  const results = React.useMemo(
    () =>
      searchServices(
        entries,
        query,
        activeCategory === "all" ? undefined : activeCategory,
      ),
    [activeCategory, entries, query],
  );
  const trimmedQuery = query.trim();
  const isSearching = trimmedQuery.length > 0 || activeCategory !== "all";
  const suggestions = React.useMemo(
    () =>
      isSearching && results.length === 0 && trimmedQuery.length >= 2
        ? getSearchSuggestions(entries, trimmedQuery, popularSearches, lang)
        : [],
    [entries, isSearching, lang, popularSearches, results.length, trimmedQuery],
  );
  const visibleResults = isHero ? results.slice(0, HERO_RESULT_LIMIT) : results;
  const resultsListId = isHero
    ? "hero-search-results"
    : "search-dialog-results";
  const activeOptionIndex =
    visibleResults.length === 0
      ? 0
      : Math.min(activeIndex, visibleResults.length - 1);
  const activeOptionId =
    isHero && !isMobile && panelOpen && visibleResults.length > 0
      ? `${resultsListId}-option-${activeOptionIndex}`
      : undefined;
  const activeModalResultIndex =
    results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);
  const activeModalOptionId =
    open && isSearching && results.length > 0
      ? `${resultsListId}-option-${activeModalResultIndex}`
      : undefined;
  const activeSuggestionIndex =
    suggestions.length === 0
      ? 0
      : Math.min(activeIndex, suggestions.length - 1);
  const modalNavigableCount =
    isSearching && results.length > 0 ? results.length : suggestions.length;

  const rememberSearch = React.useCallback((term: string) => {
    const trimmed = term.trim();
    if (trimmed.length < 2) return;
    setRecentSearches((previous) => {
      const folded = trimmed.toLowerCase();
      const next = [
        trimmed,
        ...previous.filter((item) => item.toLowerCase() !== folded),
      ].slice(0, MAX_RECENT_SEARCHES);
      writeRecentSearches(next);
      return next;
    });
  }, []);

  const clearRecentSearches = React.useCallback(() => {
    setRecentSearches([]);
    writeRecentSearches([]);
  }, []);

  const applySearchTerm = React.useCallback((term: string) => {
    setQuery(term);
    setActiveIndex(0);
  }, []);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        setQuery("");
        setActiveCategory("all");
        setActiveIndex(0);
        setPanelOpen(false);
        if (isMobile) {
          ignoreHeroFocusRef.current = true;
          window.setTimeout(() => {
            ignoreHeroFocusRef.current = false;
          }, 0);
        }
      }
    },
    [isMobile],
  );

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const isCmdK =
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "k";
      const isSlash =
        event.key === "/" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isTextInput(event.target);
      if (!isCmdK && !isSlash) return;
      event.preventDefault();
      if (isHero && !isMobile) {
        inputRef.current?.focus();
        return;
      }
      if (open) {
        inputRef.current?.focus();
        return;
      }
      setOpen(true);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [isHero, isMobile, open]);

  React.useEffect(() => {
    if (!isHero || isMobile || !panelOpen) return;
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
  }, [isHero, isMobile, panelOpen]);

  React.useEffect(() => {
    if (!open) return;
    const target =
      isSearching && results.length > 0
        ? resultRefs.current[activeModalResultIndex]
        : suggestionRefs.current[activeSuggestionIndex];
    target?.scrollIntoView?.({ block: "nearest" });
  }, [
    activeModalResultIndex,
    activeSuggestionIndex,
    isSearching,
    open,
    results.length,
  ]);

  const handleHeroInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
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

  const handleModalKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleOpenChange(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (modalNavigableCount === 0) return;
      setActiveIndex(
        (index) =>
          (Math.min(index, modalNavigableCount - 1) + 1) % modalNavigableCount,
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (modalNavigableCount === 0) return;
      setActiveIndex(
        (index) =>
          (Math.min(index, modalNavigableCount - 1) - 1 + modalNavigableCount) %
          modalNavigableCount,
      );
      return;
    }
    if (event.key === "Enter") {
      if (isSearching && results.length > 0) {
        event.preventDefault();
        resultRefs.current[activeModalResultIndex]?.click();
        return;
      }
      if (suggestions.length > 0) {
        event.preventDefault();
        suggestionRefs.current[activeSuggestionIndex]?.click();
      }
    }
  };

  const chipClass = (selected: boolean) =>
    cn(
      "inline-flex shrink-0 items-center justify-center rounded-[var(--radius-control)] border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
      selected
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-transparent text-ink-muted hover:border-accent hover:text-accent",
    );

  const renderTitle = (title: string) => {
    const segments = highlightMatch(title, query);
    return segments.map((segment) => {
      const key = `${segment.start}-${segment.match ? "match" : "text"}`;
      return segment.match ? (
        <mark
          key={key}
          className="rounded-[var(--radius-stamp)] bg-accent/20 px-0.5 text-ink"
        >
          {segment.text}
        </mark>
      ) : (
        <React.Fragment key={key}>{segment.text}</React.Fragment>
      );
    });
  };

  const renderResultItem = (
    entry: SearchEntry,
    index: number,
    listId: string,
    isActive: boolean,
  ) => {
    const isExternal = Boolean(entry.externalUrl);
    const href = isExternal
      ? entry.externalUrl
      : lang === "fil"
        ? entry.hrefFil
        : entry.hrefEn;
    const optionId = `${listId}-option-${index}`;
    const title = localizedEntryText(entry, lang, "title");
    const description = localizedEntryText(entry, lang, "desc");
    const fee = localizedEntryOptional(entry, lang, "fee");
    const processingTime = localizedEntryOptional(
      entry,
      lang,
      "processingTime",
    );
    const office = localizedEntryOptional(entry, lang, "office");
    const categoryName = localizedEntryOptional(entry, lang, "category");
    const isFast = isFastService(entry);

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
          onClick={() => rememberSearch(query)}
          className={cn(
            "relative block rounded-[var(--radius-control)] border px-3 py-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
            isActive
              ? "border-accent bg-band/60"
              : "border-border bg-card hover:border-accent",
          )}
        >
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">
              {renderTitle(title)}
            </span>
            {isExternal ? (
              <ExternalLink
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-ink-muted"
              />
            ) : null}
            {isFast ? (
              <Badge
                variant="outline"
                className="border-[var(--status-ok)] text-[var(--status-ok)]"
              >
                {tChrome(lang, "search.fast")}
              </Badge>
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
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            {categoryName ? (
              <span className="inline-flex items-center gap-1">
                <Folder aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{categoryName}</span>
              </span>
            ) : null}
            {fee ? (
              <span className="inline-flex items-center gap-1">
                <Banknote aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span className="tabular-nums">{fee}</span>
              </span>
            ) : null}
            {processingTime ? (
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>{processingTime}</span>
              </span>
            ) : null}
            {office ? (
              <span className="inline-flex items-center gap-1">
                <Building2
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span>{office}</span>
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
  };

  const inlineResultsPanel =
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
        className="relative space-y-1.5"
      >
        {visibleResults.map((entry, index) =>
          renderResultItem(
            entry,
            index,
            resultsListId,
            index === activeOptionIndex,
          ),
        )}
      </ul>
    );

  const modalBody = !isSearching ? (
    <div className="space-y-5">
      {recentSearches.length > 0 ? (
        <section
          aria-labelledby="search-recent-heading"
          className="space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="search-recent-heading"
              className="text-sm font-semibold text-ink"
            >
              {tChrome(lang, "search.recent")}
            </h2>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="inline-flex min-h-[36px] items-center rounded-[var(--radius-control)] px-2 text-xs font-medium text-accent underline-offset-2 transition-colors duration-150 hover:text-[var(--accent-hover)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
            >
              {tChrome(lang, "search.clearRecent")}
            </button>
          </div>
          <ul className="flex list-none flex-col gap-1">
            {recentSearches.slice(0, VISIBLE_RECENT_SEARCHES).map((term) => (
              <li key={term}>
                <button
                  type="button"
                  onClick={() => applySearchTerm(term)}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-[var(--radius-control)] border border-transparent px-2 text-left text-sm text-ink transition-colors duration-150 hover:border-accent hover:bg-band/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
                >
                  <Clock
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-ink-muted"
                  />
                  <span>{term}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {popularSearches.length > 0 ? (
        <section
          aria-labelledby="search-popular-heading"
          className="space-y-1.5"
        >
          <h2
            id="search-popular-heading"
            className="text-sm font-semibold text-ink"
          >
            {tChrome(lang, "search.popular")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {popularSearches.slice(0, VISIBLE_POPULAR_SEARCHES).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => applySearchTerm(term)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-ground px-3 py-2 text-left text-xs font-medium text-ink transition-colors duration-150 hover:border-accent hover:bg-band hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                <Search
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                />
                <span>{term}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  ) : results.length > 0 ? (
    <ul
      id={resultsListId}
      // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: WAI-ARIA listbox pattern for the search results list.
      role="listbox"
      aria-label={tChrome(lang, "search.title")}
      className="relative space-y-2"
    >
      {results.map((entry, index) =>
        renderResultItem(
          entry,
          index,
          resultsListId,
          index === activeModalResultIndex,
        ),
      )}
    </ul>
  ) : suggestions.length > 0 ? (
    <section aria-labelledby="search-didyoumean-heading" className="space-y-2">
      <h2
        id="search-didyoumean-heading"
        className="text-sm font-semibold text-ink"
      >
        {tChrome(lang, "search.didYouMean")}
      </h2>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={suggestion}
            ref={(node) => {
              suggestionRefs.current[index] = node;
            }}
            type="button"
            onClick={() => applySearchTerm(suggestion)}
            data-active={index === activeSuggestionIndex ? "true" : "false"}
            className={cn(
              "inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-left text-sm text-ink transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
              index === activeSuggestionIndex
                ? "border-accent bg-band/60"
                : "border-border bg-ground hover:border-accent",
            )}
          >
            <Search
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-ink-muted"
            />
            <span>{suggestion}</span>
          </button>
        ))}
      </div>
    </section>
  ) : (
    <div className="rounded-[var(--radius-container)] border border-border bg-band/40 px-4 py-8 text-center">
      <Search aria-hidden="true" className="mx-auto h-6 w-6 text-ink-muted" />
      <p className="mt-2 text-sm font-medium text-ink">
        {tChrome(lang, "search.noResults")}
      </p>
      <p className="mt-1 text-xs text-ink-muted">
        {tChrome(lang, "search.noResultsHint")}
      </p>
    </div>
  );

  const modalContent = (
    <DialogContent
      fullScreenMobile
      hideDefaultClose
      closeLabel={tChrome(lang, "search.close")}
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        inputRef.current?.focus();
      }}
    >
      <DialogTitle className="sr-only">
        {tChrome(lang, "search.title")}
      </DialogTitle>
      <DialogDescription className="sr-only">
        {resolvedPlaceholder}
      </DialogDescription>

      <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3 sm:px-5">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
          />
          <Input
            ref={inputRef}
            value={query}
            role="combobox"
            aria-expanded={open && isSearching && results.length > 0}
            aria-controls={resultsListId}
            aria-activedescendant={activeModalOptionId}
            aria-autocomplete="list"
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleModalKeyDown}
            placeholder={resolvedPlaceholder}
            aria-label={tChrome(lang, "search.ariaLabel")}
            autoComplete="off"
            className={cn(
              "min-h-[44px] bg-ground pl-9 text-base sm:text-sm",
              query ? "pr-16" : "pr-3",
            )}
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
              className="absolute right-1.5 top-1/2 inline-flex min-h-[44px] -translate-y-1/2 items-center justify-center rounded-[var(--radius-control)] px-2 text-xs font-medium text-ink-muted transition-colors duration-150 hover:bg-band hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
            >
              {tChrome(lang, "search.clearRecent")}
            </button>
          ) : null}
        </div>
        <DialogClose
          type="button"
          aria-label={tChrome(lang, "search.close")}
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-ground text-ink-muted transition-colors duration-150 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </DialogClose>
      </div>

      <div className="shrink-0 border-b border-border bg-band/30 px-4 py-2.5 sm:px-5">
        <fieldset
          className="min-w-0 w-full border-0 p-0"
          aria-label={tChrome(lang, "search.categoryFilter")}
        >
          <div className="flex flex-nowrap gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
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
          </div>
        </fieldset>
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-5">
        {modalBody}
      </div>

      {isSearching && results.length > 0 ? (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-band/30 px-4 py-2.5 text-xs text-ink-muted sm:px-5">
          <p role="status" aria-live="polite">
            {tChrome(
              lang,
              results.length === 1
                ? "search.resultsOne"
                : "search.resultsOther",
              { count: results.length },
            )}
          </p>
          <div className="hidden items-center gap-3 sm:flex">
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded-[var(--radius-stamp)] border border-border bg-ground px-1 py-0.5 font-mono text-xs text-ink-muted">
                Up
              </kbd>
              <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded-[var(--radius-stamp)] border border-border bg-ground px-1 py-0.5 font-mono text-xs text-ink-muted">
                Down
              </kbd>
              <span>{tChrome(lang, "search.keyNavigate")}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded-[var(--radius-stamp)] border border-border bg-ground px-1 py-0.5 font-mono text-xs text-ink-muted">
                Enter
              </kbd>
              <span>{tChrome(lang, "search.keySelect")}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex min-w-[1.5rem] items-center justify-center rounded-[var(--radius-stamp)] border border-border bg-ground px-1 py-0.5 font-mono text-xs text-ink-muted">
                Esc
              </kbd>
              <span>{tChrome(lang, "search.keyClose")}</span>
            </span>
          </div>
        </div>
      ) : null}
    </DialogContent>
  );

  if (isHero) {
    const heroSearch = (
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
                if (isMobile) return;
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setActiveIndex(0);
                setPanelOpen(
                  nextQuery.trim().length > 0 || activeCategory !== "all",
                );
              }}
              onFocus={() => {
                if (isMobile) {
                  if (ignoreHeroFocusRef.current) return;
                  setOpen(true);
                  return;
                }
                if (suppressFocusOpenRef.current) return;
                if (query.trim().length > 0 || activeCategory !== "all") {
                  setPanelOpen(true);
                }
              }}
              onClick={() => {
                if (isMobile) {
                  setOpen(true);
                  return;
                }
                if (query.trim().length > 0 || activeCategory !== "all") {
                  setPanelOpen(true);
                }
              }}
              onKeyDown={(event) => {
                if (isMobile) {
                  if (event.key === "ArrowDown" || event.key === "Enter") {
                    event.preventDefault();
                    setOpen(true);
                  }
                  return;
                }
                handleHeroInputKeyDown(event);
              }}
              placeholder={resolvedPlaceholder}
              aria-label={tChrome(lang, "search.ariaLabel")}
              aria-expanded={isMobile ? open : panelOpen}
              aria-controls={isMobile ? undefined : resultsListId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              autoComplete="off"
              className={cn(
                "min-h-[44px] bg-ground pl-9 text-base sm:text-sm",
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
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center rounded-[var(--radius-stamp)] border border-border bg-band px-1.5 py-0.5 font-mono text-xs text-ink-muted sm:inline-flex">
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
              if (isMobile) {
                setOpen(true);
                return;
              }
              setPanelOpen(query.trim().length > 0 || nextCategory !== "all");
            }}
            aria-label={tChrome(lang, "search.categoryFilter")}
            className="min-h-[44px] w-full rounded-[var(--radius-control)] border border-border bg-ground px-3 py-2 text-sm text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] sm:w-auto"
          >
            <option value="all">{tChrome(lang, "search.allCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {!isMobile && panelOpen ? (
          <section
            aria-label={tChrome(lang, "search.title")}
            className="absolute left-0 right-0 top-[calc(100%+0.375rem)] z-40 max-h-[min(75vh,28rem)] overflow-y-auto rounded-[var(--radius-container)] border border-border bg-popover p-3 shadow-[var(--shadow-overlay)]"
          >
            <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
              {tChrome(lang, "search.results", {
                count: results.length,
              })}
            </p>
            {inlineResultsPanel}
          </section>
        ) : null}
      </div>
    );

    if (!isMobile) return heroSearch;

    return (
      <>
        {heroSearch}
        <Dialog open={open} onOpenChange={handleOpenChange}>
          {modalContent}
        </Dialog>
      </>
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
      {modalContent}
    </Dialog>
  );
}

export default SearchModal;
