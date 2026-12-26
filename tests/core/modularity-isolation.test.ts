import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { HeroCounterSlot, islandSlots, SidebarSlot } from "@site/slots";
import { describe, expect, it } from "vitest";

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const entryPath = join(dir, entry);
    if (statSync(entryPath).isDirectory()) {
      out.push(...walk(entryPath));
    } else {
      out.push(entryPath);
    }
  }
  return out;
}

describe("src/core/ municipality-agnostic boundary", () => {
  it("contains zero hardcoded municipality brand/place copy or Plaza hex literals", () => {
    const files = walk("src/core");
    const violations: string[] = [];
    const forbidden =
      /\bBagac\b|betterbagac\.org|#9A3D24|#F6F1E7|#EAE0CE|#2B1D14/i;

    for (const file of files) {
      const text = readFileSync(file, "utf8");
      if (forbidden.test(text)) {
        violations.push(file);
      }
    }

    expect(violations).toEqual([]);
  });
});

describe("site motif pack exports", () => {
  it("exports HeaderCornice, SearchFrame, MotifDivider, and OriginCard with matching Astro files", () => {
    const indexPath = "src/site/motifs/index.ts";
    expect(existsSync(indexPath)).toBe(true);

    const source = readFileSync(indexPath, "utf8");
    for (const name of [
      "HeaderCornice",
      "SearchFrame",
      "MotifDivider",
      "OriginCard",
    ]) {
      expect(source).toMatch(
        new RegExp(`export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`),
      );
      expect(existsSync(`src/site/motifs/${name}.astro`)).toBe(true);
    }
  });
});

describe("optional municipality island slot registry", () => {
  it("defaults HeroCounterSlot and SidebarSlot to null", () => {
    expect(HeroCounterSlot).toBeNull();
    expect(SidebarSlot).toBeNull();
    expect(islandSlots).toEqual({
      HeroCounterSlot: null,
      SidebarSlot: null,
    });
  });
});
