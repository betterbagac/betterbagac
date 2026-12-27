import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const DIST_DIR = resolve("dist");
const distExists = existsSync(DIST_DIR);
const skipReason = "dist/ does not exist — run `pnpm build` first";

if (!distExists) {
  console.warn(`Skipping dist audit: ${skipReason}`);
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function htmlFiles(): string[] {
  return walk(DIST_DIR).filter((file) => file.endsWith(".html"));
}

function decodeHref(href: string): string {
  return href.replaceAll("&amp;", "&");
}

function resolvesToFile(distPath: string): boolean {
  const cleanPath = distPath.split("#")[0].split("?")[0];
  if (!cleanPath.startsWith("/")) return false;
  let decoded: string;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {
    decoded = cleanPath;
  }
  const target = resolve(DIST_DIR, `.${decoded}`);
  if (!target.startsWith(DIST_DIR)) return false;
  const candidates = [
    target,
    join(target, "index.html"),
    `${target.replace(/\/$/, "")}.html`,
  ];
  return candidates.some((candidate) => {
    try {
      return statSync(candidate).isFile();
    } catch {
      return false;
    }
  });
}

function isExcludedInternalHref(href: string): boolean {
  return (
    href.startsWith("#") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("//") ||
    href === "/transparency" ||
    href.startsWith("/transparency?") ||
    href.startsWith("/transparency#")
  );
}

describe.skipIf(!distExists)(`dist/ post-build audit (${skipReason})`, () => {
  it("resolves every internal <a href> across all generated HTML files", () => {
    const files = htmlFiles();
    expect(files.length).toBeGreaterThan(0);

    const deadLinks: Array<{ file: string; href: string }> = [];
    for (const file of files) {
      const html = readFileSync(file, "utf8");
      for (const match of html.matchAll(
        /<a\b[^>]*?\bhref\s*=\s*"([^"]*)"/gis,
      )) {
        const rawHref = decodeHref(match[1]).trim();
        if (!rawHref.startsWith("/") || isExcludedInternalHref(rawHref)) {
          continue;
        }
        if (!resolvesToFile(rawHref)) {
          deadLinks.push({
            file: relative(DIST_DIR, file),
            href: rawHref,
          });
        }
      }
    }

    expect(deadLinks).toEqual([]);
  });

  it("has a matching /fil/ counterpart with lang fil and hreflang en for every English route", () => {
    const enFiles = htmlFiles().filter((file) => {
      const rel = relative(DIST_DIR, file);
      return !rel.startsWith("fil/") && rel !== "404.html";
    });
    expect(enFiles.length).toBeGreaterThan(0);

    const missing: string[] = [];
    const badLang: string[] = [];
    const missingAlternate: string[] = [];

    for (const enFile of enFiles) {
      const rel = relative(DIST_DIR, enFile);
      const filFile = join(DIST_DIR, "fil", rel);
      if (!existsSync(filFile)) {
        missing.push(rel);
        continue;
      }
      const filHtml = readFileSync(filFile, "utf8");
      if (!/<html\b[^>]*\blang\s*=\s*"fil"/i.test(filHtml)) {
        badLang.push(rel);
      }
      if (
        !/<link\b[^>]*\brel\s*=\s*"alternate"[^>]*\bhreflang\s*=\s*"en"/i.test(
          filHtml,
        ) &&
        !/<link\b[^>]*\bhreflang\s*=\s*"en"[^>]*\brel\s*=\s*"alternate"/i.test(
          filHtml,
        )
      ) {
        missingAlternate.push(rel);
      }
    }

    expect(missing).toEqual([]);
    expect(badLang).toEqual([]);
    expect(missingAlternate).toEqual([]);
  });

  it("ships non-empty sitemap-index.xml, robots.txt, and _redirects", () => {
    for (const name of ["sitemap-index.xml", "robots.txt", "_redirects"]) {
      const file = join(DIST_DIR, name);
      expect(existsSync(file), `${name} should exist in dist/`).toBe(true);
      expect(
        readFileSync(file, "utf8").trim().length,
        `${name} should be non-empty`,
      ).toBeGreaterThan(0);
    }
  });

  it("keeps pure static reading pages free of islands and heavy chart/table JS", () => {
    const readingPages = [
      "terms/index.html",
      "privacy/index.html",
      "accessibility/index.html",
      "sitemap/index.html",
      "404.html",
    ];
    const heavyRefs = /chart\.js|DPWHTable|StatsCharts/i;

    for (const page of readingPages) {
      const file = join(DIST_DIR, page);
      expect(existsSync(file), `${page} should exist in dist/`).toBe(true);
      const html = readFileSync(file, "utf8");
      expect(html, `${page} should have zero <astro-island> tags`).not.toMatch(
        /<astro-island\b/i,
      );
      expect(
        html,
        `${page} should not reference chart.js, DPWHTable, or StatsCharts`,
      ).not.toMatch(heavyRefs);
    }
  });

  it("keeps heavy chart/table chunks out of government and data-sources pages", () => {
    const heavyRefs = /chart\.js|DPWHTable|StatsCharts/i;

    for (const page of ["government/index.html", "data-sources/index.html"]) {
      const file = join(DIST_DIR, page);
      expect(existsSync(file), `${page} should exist in dist/`).toBe(true);
      const html = readFileSync(file, "utf8");
      expect(
        html,
        `${page} should not reference StatsCharts, DPWHTable, or chart.js`,
      ).not.toMatch(heavyRefs);
    }
  });

  it("contains zero 'Ramon Logan Jr.' or 'Google Analytics' occurrences in generated HTML", () => {
    const offenders: string[] = [];
    for (const file of htmlFiles()) {
      const html = readFileSync(file, "utf8");
      if (/Ramon Logan Jr\.|Google Analytics/i.test(html)) {
        offenders.push(relative(DIST_DIR, file));
      }
    }
    expect(offenders).toEqual([]);
  });

  it("excludes dev-only /_review and _staging artifacts from dist/ and sitemap", () => {
    const allFiles = walk(DIST_DIR);
    const leakedFiles = allFiles
      .map((file) => relative(DIST_DIR, file))
      .filter((rel) => /_review|_staging/i.test(rel));
    expect(leakedFiles).toEqual([]);

    const sitemapFiles = allFiles.filter((file) => {
      const rel = relative(DIST_DIR, file);
      return /^sitemap.*\.xml$/i.test(rel);
    });
    expect(sitemapFiles.length).toBeGreaterThan(0);

    const leakedSitemapRefs: string[] = [];
    for (const file of sitemapFiles) {
      const xml = readFileSync(file, "utf8");
      if (/_review|_staging/i.test(xml)) {
        leakedSitemapRefs.push(relative(DIST_DIR, file));
      }
    }
    expect(leakedSitemapRefs).toEqual([]);
  });
});
