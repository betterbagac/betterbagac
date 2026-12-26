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

export function SearchModal({
  lang,
  entries,
  categories,
  triggerVariant = "compact",
  placeholder,
}: SearchModalProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const resultRefs = React.useRef<Array<HTMLAnchorElement | null>>([]);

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
      setOpen(true);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setActiveCategory("all");
      setActiveIndex(0);
    }
  }, []);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length === 0 ? 0 : (index + 1) % results.length,
      );
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length === 0
          ? 0
          : (index - 1 + results.length) % results.length,
      );
      return;
    }
    if (event.key === "Enter" && results.length > 0) {
      event.preventDefault();
      resultRefs.current[activeIndex]?.click();
    }
  };

  const chipClass = (selected: boolean) =>
    cn(
      "inline-flex items-center justify-center rounded-[var(--radius-control)] border px-2.5 py-1 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]",
      selected
        ? "border-accent bg-accent text-primary-foreground"
        : "border-border bg-transparent text-ink-muted hover:border-accent hover:text-accent",
    );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant={triggerVariant === "hero" ? "default" : "outline"}
          size={triggerVariant === "hero" ? "lg" : "default"}
          className={cn(
            triggerVariant === "hero"
              ? "h-auto w-full justify-between gap-4 px-4 py-3 text-left"
              : "gap-2",
          )}
          aria-label={tChrome(lang, "search.open")}
        >
          <span className="font-medium">{tChrome(lang, "search.open")}</span>
          {triggerVariant === "hero" ? (
            <span className="hidden truncate text-xs font-normal text-primary-foreground/80 sm:inline">
              {resolvedPlaceholder}
            </span>
          ) : (
            <kbd className="rounded-[var(--radius-stamp)] border border-border px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              /
            </kbd>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent
        className="max-w-xl"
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
          />

          <fieldset
            className="flex flex-wrap gap-1.5 border-0 p-0"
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

          {results.length === 0 ? (
            <div className="rounded-[var(--radius-container)] border border-border bg-band/40 px-4 py-6 text-center">
              <p className="text-sm font-medium text-ink">
                {tChrome(lang, "search.noResults")}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {tChrome(lang, "search.noResultsHint")}
              </p>
            </div>
          ) : (
            <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {results.map((entry, index) => {
                const isExternal = Boolean(entry.externalUrl);
                const href = isExternal
                  ? entry.externalUrl
                  : lang === "fil"
                    ? entry.hrefFil
                    : entry.hrefEn;
                const isActive = index === activeIndex;
                const title = localizedEntryText(entry, lang, "title");
                const description = localizedEntryText(entry, lang, "desc");

                return (
                  <li key={`${entry.slug}-${entry.categoryId}`}>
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
                      <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-muted">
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
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default SearchModal;
