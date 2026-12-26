import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const LEGACY_CATEGORIES = [
  "certificates",
  "business",
  "tax-payments",
  "social-services",
  "health",
  "agriculture",
  "infrastructure",
  "education",
  "public-safety",
  "environment",
];

describe("dual-host routing parity (Vercel + Cloudflare)", () => {
  it("permanently redirects /transparency, /sitemap-page, and all 10 legacy .html category URLs in vercel.json", () => {
    const cfg = JSON.parse(readFileSync("vercel.json", "utf8"));
    const redirects = cfg.redirects as Array<{
      source: string;
      destination: string;
      statusCode?: number;
      permanent?: boolean;
    }>;
    const trans = redirects.find((r) => r.source === "/transparency");
    expect(trans?.destination).toBe("https://transparency.betterbagac.org/");
    expect(trans?.statusCode ?? (trans?.permanent ? 308 : 0)).toBe(308);

    const oldSitemap = redirects.find((r) => r.source === "/sitemap-page");
    expect(oldSitemap?.destination).toBe("/sitemap");
    expect(oldSitemap?.statusCode ?? (oldSitemap?.permanent ? 308 : 0)).toBe(
      308,
    );

    for (const cat of LEGACY_CATEGORIES) {
      const rule = redirects.find((r) => r.source === `/services/${cat}.html`);
      expect(rule?.destination).toBe(`/services/${cat}`);
      expect(rule?.statusCode ?? (rule?.permanent ? 308 : 0)).toBe(308);
    }
  });

  it("mirrors all 308 redirects in Cloudflare public/_redirects", () => {
    const lines = readFileSync("public/_redirects", "utf8")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    expect(lines).toContain(
      "/transparency https://transparency.betterbagac.org/ 308",
    );
    expect(lines).toContain("/sitemap-page /sitemap 308");
    for (const cat of LEGACY_CATEGORIES) {
      expect(lines).toContain(`/services/${cat}.html /services/${cat} 308`);
    }
  });
});
