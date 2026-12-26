import type { Lang } from "./chrome";

export interface AlternatePaths {
  en: string;
  fil: string;
}

function splitSuffix(path: string): { pathname: string; suffix: string } {
  const index = path.search(/[?#]/);
  if (index === -1) return { pathname: path, suffix: "" };
  return {
    pathname: path.slice(0, index),
    suffix: path.slice(index),
  };
}

function normalizePathname(pathname: string): string {
  let normalized = pathname.trim();
  if (!normalized.startsWith("/")) normalized = `/${normalized}`;
  normalized = normalized.replace(/\/{2,}/g, "/");
  if (normalized.length > 1) normalized = normalized.replace(/\/+$/, "");
  return normalized === "" ? "/" : normalized;
}

export function stripLocalePrefix(path: string): string {
  const { pathname, suffix } = splitSuffix(path);
  const normalized = normalizePathname(pathname);
  let stripped = normalized;
  if (normalized === "/fil") {
    stripped = "/";
  } else if (normalized.startsWith("/fil/")) {
    stripped = normalized.slice(4);
  }
  return `${normalizePathname(stripped)}${suffix}`;
}

export function localizePath(path: string, lang: Lang): string {
  const { pathname, suffix } = splitSuffix(path);
  const normalized = normalizePathname(pathname);
  if (lang === "fil") {
    const filPath =
      normalized === "/fil" || normalized.startsWith("/fil/")
        ? normalized
        : normalized === "/"
          ? "/fil"
          : `/fil${normalized}`;
    return `${filPath}${suffix}`;
  }
  return `${stripLocalePrefix(normalized)}${suffix}`;
}

export function getAlternatePaths(pathname: string): AlternatePaths {
  const base = stripLocalePrefix(pathname);
  return {
    en: localizePath(base, "en"),
    fil: localizePath(base, "fil"),
  };
}

export function resolveLegacyLangRedirect(
  pathname: string,
  search: string,
): string | null {
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const requested = params.get("lang")?.trim().toLowerCase();
  if (requested !== "fil" && requested !== "en") return null;

  const normalized = normalizePathname(pathname);
  const isFilPath = normalized === "/fil" || normalized.startsWith("/fil/");

  let target: string;
  if (requested === "fil") {
    if (isFilPath) return null;
    target = localizePath(normalized, "fil");
  } else {
    if (!isFilPath) return null;
    target = localizePath(normalized, "en");
  }

  params.delete("lang");
  const remaining = params.toString();
  return remaining ? `${target}?${remaining}` : target;
}
