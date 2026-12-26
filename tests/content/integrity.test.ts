import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CategorySchema,
  DpwhDatasetSchema,
  FinanceSchema,
  GovernmentSchema,
  HistorySchema,
  LegislativeSchema,
  NewsSchema,
  ServiceSchema,
  StatisticsSchema,
} from "@core/schemas";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

const CONTENT_ROOT = "src/site/content";

const CANONICAL_CATEGORIES = [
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
] as const;

const LEGACY_ORPHAN_SLUGS = [
  "mswdo",
  "municipal-civil-registrar",
  "municipal-general-services",
] as const;

const CANONICAL_MERGED_SLUGS = [
  "mswdo-services",
  "civil-registrar",
  "general-services",
] as const;

const FILIPIZEN_SERVICES = [
  {
    slug: "online-business-billing",
    categoryId: "business",
    externalUrl: "https://www.filipizen.com/partners/bataan_bagac/bpls/billing",
  },
  {
    slug: "online-new-business",
    categoryId: "business",
    externalUrl:
      "https://www.filipizen.com/partners/bataan_bagac/bpls/newbusiness",
  },
  {
    slug: "online-business-renewal",
    categoryId: "business",
    externalUrl:
      "https://www.filipizen.com/partners/bataan_bagac/bpls/renewbusiness",
  },
  {
    slug: "online-rpt-billing",
    categoryId: "tax-payments",
    externalUrl:
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
  },
  {
    slug: "online-payment-order",
    categoryId: "tax-payments",
    externalUrl: "https://www.filipizen.com/partners/bataan_bagac/po/billing",
  },
] as const;

const BARANGAY_NAMES = [
  "Atilano L. Ricardo",
  "Bagumbayan",
  "Banawang",
  "Binuangan",
  "Binukawan",
  "Ibaba",
  "Ibis",
  "Pag-asa",
  "Parang",
  "Paysawan",
  "Quinawan",
  "San Antonio",
  "Saysain",
  "Tabing-Ilog",
] as const;

function readYamlFile<T>(relativePath: string): T {
  const raw = readFileSync(join(CONTENT_ROOT, relativePath), "utf8");
  return yaml.load(raw) as T;
}

function readJsonFile<T>(relativePath: string): T {
  return JSON.parse(
    readFileSync(join(CONTENT_ROOT, relativePath), "utf8"),
  ) as T;
}

function listRecordFiles(directory: string, extension: RegExp): string[] {
  const absolute = join(CONTENT_ROOT, directory);
  if (!existsSync(absolute)) return [];
  return readdirSync(absolute)
    .filter((entry) => extension.test(entry))
    .sort();
}

function readYamlCollection<T>(directory: string): Array<{
  file: string;
  data: T;
}> {
  return listRecordFiles(directory, /\.ya?ml$/i).map((file) => ({
    file,
    data: readYamlFile<T>(join(directory, file)),
  }));
}

describe("canonical categories collection", () => {
  const records = readYamlCollection<unknown>("categories");
  const files = listRecordFiles("categories", /\.ya?ml$/i);

  it("contains exactly the 10 canonical categories with EN and FIL name/description", () => {
    expect(files.map((file) => file.replace(/\.ya?ml$/i, ""))).toEqual(
      [...CANONICAL_CATEGORIES].sort(),
    );
    expect(records).toHaveLength(10);

    const parsed = records.map(({ file, data }) => {
      const category = CategorySchema.parse(data);
      expect(category.name.en.trim().length, `${file} name.en`).toBeGreaterThan(
        0,
      );
      expect(
        category.name.fil?.trim().length,
        `${file} name.fil`,
      ).toBeGreaterThan(0);
      expect(
        category.description.en.trim().length,
        `${file} description.en`,
      ).toBeGreaterThan(0);
      expect(
        category.description.fil?.trim().length,
        `${file} description.fil`,
      ).toBeGreaterThan(0);
      return category;
    });

    const slugs = parsed
      .map((category) => category.slug ?? category.id)
      .filter((value): value is string => Boolean(value));
    expect(new Set(slugs)).toEqual(new Set(CANONICAL_CATEGORIES));
  });
});

describe("unified services collection", () => {
  const records = readYamlCollection<unknown>("services").map(
    ({ file, data }) => ({
      file,
      service: ServiceSchema.parse(data),
    }),
  );
  const slugs = records.map(({ service }) => service.slug ?? "");
  const services = records.map(({ service }) => service);

  it("validates every service, has unique slugs, canonical categories, and zero .html URLs", () => {
    expect(services.length).toBeGreaterThanOrEqual(75);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const { file, service } of records) {
      expect(service.slug, `${file} slug`).toBeTruthy();
      expect(
        file.replace(/\.(ya?ml|json)$/i, ""),
        `${file} filename matches slug`,
      ).toBe(service.slug);
      expect(CANONICAL_CATEGORIES).toContain(service.categoryId);
      expect(service.categoryId).not.toBe("online");
      expect(service.categoryId).not.toBe("government");
      expect(
        JSON.stringify(service),
        `${file} contains an .html URL or slug`,
      ).not.toMatch(/\.html?(?:["/?#]|$)/i);
    }
  });

  it("keeps all 57 original catalog services plus the promoted category cards", () => {
    expect(services.length).toBeGreaterThanOrEqual(80);
  });

  it("marks at least 18 full authored guides and leaves partial services without fabricated steps", () => {
    const fullGuides = services.filter(
      (service) =>
        service.isPartial === false &&
        Array.isArray(service.steps) &&
        service.steps.length > 0,
    );
    expect(fullGuides.length).toBeGreaterThanOrEqual(18);

    for (const service of services) {
      if (service.isPartial) {
        expect(
          service.steps?.length ?? 0,
          `${service.slug} partial steps`,
        ).toBe(0);
      }
    }
  });

  it("assigns all 5 Filipizen billing services to business (3) and tax-payments (2) as external online links", () => {
    const filipizen = services.filter((service) =>
      service.externalUrl?.includes("filipizen.com"),
    );
    expect(filipizen).toHaveLength(5);

    for (const expected of FILIPIZEN_SERVICES) {
      const service = services.find((item) => item.slug === expected.slug);
      expect(service, expected.slug).toBeTruthy();
      expect(service?.externalUrl, expected.slug).toBe(expected.externalUrl);
      expect(service?.isOnline, expected.slug).toBe(true);
      expect(service?.categoryId, expected.slug).toBe(expected.categoryId);
    }

    expect(
      filipizen.filter((service) => service.categoryId === "business"),
    ).toHaveLength(3);
    expect(
      filipizen.filter((service) => service.categoryId === "tax-payments"),
    ).toHaveLength(2);
    for (const service of filipizen) {
      expect(service.externalUrl).toMatch(
        /^https:\/\/www\.filipizen\.com\/partners\/bataan_bagac\/.+/,
      );
    }
  });

  it("retires the 3 legacy orphan slugs and keeps the canonical services with merged authored content", () => {
    for (const orphan of LEGACY_ORPHAN_SLUGS) {
      expect(existsSync(join(CONTENT_ROOT, "services", `${orphan}.yaml`))).toBe(
        false,
      );
      expect(slugs).not.toContain(orphan);
    }

    for (const canonical of CANONICAL_MERGED_SLUGS) {
      expect(
        existsSync(join(CONTENT_ROOT, "services", `${canonical}.yaml`)),
      ).toBe(true);
      const service = services.find((item) => item.slug === canonical);
      expect(service, canonical).toBeTruthy();
      expect(service?.isPartial, canonical).toBe(false);
      expect(service?.steps?.length ?? 0, canonical).toBeGreaterThan(0);
    }

    const civilRegistrar = services.find(
      (service) => service.slug === "civil-registrar",
    );
    expect(JSON.stringify(civilRegistrar)).toContain("2nd Floor");

    const mswdo = services.find((service) => service.slug === "mswdo-services");
    expect(JSON.stringify(mswdo)).toContain(
      "Supporting documents based on program",
    );
    expect(JSON.stringify(mswdo)).toContain("What are the office hours?");

    const generalServices = services.find(
      (service) => service.slug === "general-services",
    );
    expect(JSON.stringify(generalServices)).toContain("Equipment Request");
    expect(JSON.stringify(generalServices)).toContain("Information Desk");
    expect(JSON.stringify(generalServices)).toContain("Submit Request");
  });

  it("maps general-services to infrastructure and human-resource to certificates", () => {
    const generalServices = services.find(
      (service) =>
        service.slug === "general-services" ||
        service.id === "general-services",
    );
    expect(generalServices?.categoryId).toBe("infrastructure");

    const humanResource = services.find(
      (service) =>
        service.id === "human-resource" ||
        service.slug === "human-resource-management",
    );
    expect(humanResource).toBeTruthy();
    expect(humanResource?.categoryId).toBe("certificates");
  });

  it("uses the legacy-unsourced provenance for migrated services without a primary source", () => {
    for (const service of services) {
      if (service.externalUrl) continue;
      expect(service.provenance.sourceName).toBe(
        "Legacy BetterBagac portal (source pending verification)",
      );
      expect(service.provenance.sourceTier).toBe("unverified-legacy");
    }
  });
});

describe("finance collection", () => {
  it("validates BLGF FY 2024 receipts and expenditure with primary provenance", () => {
    const finance = FinanceSchema.parse(
      readYamlFile<unknown>("finance/fy2024.yaml"),
    );
    expect(finance.fiscalYear).toBe(2024);
    expect(finance.receipts.total).toBe(237_775_283.29);
    expect(finance.expenditure).toBe(184_362_276.65);
    expect(finance.provenance.sourceTier).toBe("primary-official");
    expect(finance.provenance.retrievedAt).toBe("2026-11-09");
    expect(finance.provenance.sourceUrl).toBeTruthy();
  });
});

describe("DPWH projects collection", () => {
  it("contains 118 validated rows with 92 completed, 5 ongoing, and 21 for procurement", () => {
    const dataset = DpwhDatasetSchema.parse(
      readJsonFile<unknown>("dpwh/projects.json"),
    );
    expect(dataset.projects).toHaveLength(118);
    expect(dataset.summary.totalProjects).toBe(118);
    expect(dataset.summary.completedProjects).toBe(92);
    expect(dataset.summary.ongoingProjects).toBe(5);
    expect(dataset.summary.forProcurementProjects).toBe(21);
    expect(dataset.provenance.retrievedAt).toBe("2026-10-25");

    const labels = dataset.projects.reduce<Record<string, number>>(
      (counts, project) => {
        const key = project.statusLabel ?? String(project.status);
        counts[key] = (counts[key] ?? 0) + 1;
        return counts;
      },
      {},
    );
    expect(labels.Completed).toBe(92);
    expect(labels.Ongoing).toBe(5);
    expect(labels["For Procurement"]).toBe(21);
  });
});

describe("legislative collection", () => {
  it("contains 2 verified ordinances from a news-civic source dated 2026-10-25", () => {
    const records = readYamlCollection<unknown>("legislative");
    expect(records).toHaveLength(2);
    for (const { file, data } of records) {
      const record = LegislativeSchema.parse(data);
      expect(record.kind, file).toBe("ordinance");
      expect(record.provenance.sourceTier, file).toBe("news-civic");
      expect(record.provenance.retrievedAt, file).toBe("2026-10-25");
      expect(record.provenance.sourceUrl, file).toBeTruthy();
    }
  });
});

describe("news collection", () => {
  it("contains 5 summary-only news items without fabricated bodies", () => {
    const records = readYamlCollection<unknown>("news");
    expect(records).toHaveLength(5);
    for (const { file, data } of records) {
      const item = NewsSchema.parse(data);
      expect(item.body, file).toBeUndefined();
      expect(item.summary ?? item.description, file).toBeTruthy();
    }
  });
});

describe("government collection", () => {
  it("validates officials and all 14 barangays", () => {
    const government = GovernmentSchema.parse(
      readYamlFile<unknown>("government/bagac.yaml"),
    );
    expect(government.officials.length).toBe(13);
    const officialNames = government.officials.map((official) => official.name);
    expect(officialNames).toContain("Hon. Ron Michael Alexis R. Del Rosario");
    expect(officialNames).toContain("Hon. Rommel V. Del Rosario");
    expect(
      government.officials.filter(
        (official) => official.branch === "legislative",
      ),
    ).toHaveLength(11);

    expect(government.barangays).toHaveLength(14);
    expect(government.barangays.map((barangay) => barangay.name)).toEqual([
      ...BARANGAY_NAMES,
    ]);
  });
});

describe("statistics collection", () => {
  it("carries population, 14 barangays, poverty estimates, and CMCI 2016-2024 pillar scores", () => {
    const statistics = StatisticsSchema.parse(
      readYamlFile<unknown>("statistics/bagac.yaml"),
    );
    expect(statistics.population).toBe(32799);
    expect(statistics.barangays).toHaveLength(14);
    expect(
      statistics.barangays?.reduce(
        (sum, barangay) => sum + barangay.population,
        0,
      ),
    ).toBe(31365);
    expect(statistics.poverty?.map((estimate) => estimate.year)).toEqual([
      2021, 2023,
    ]);
    expect(statistics.poverty?.map((estimate) => estimate.rate)).toEqual([
      12.46, 10.79,
    ]);
    expect(statistics.cmci?.years).toEqual([
      2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024,
    ]);
    expect(statistics.cmci?.pillars).toHaveLength(5);
    for (const pillar of statistics.cmci?.pillars ?? []) {
      expect(pillar.scores, pillar.id).toHaveLength(9);
    }
  });
});

describe("history collection", () => {
  it("has all 7 bilingual timeline years and a grounded bilingual origin card", () => {
    const history = HistorySchema.parse(
      readYamlFile<unknown>("history/bagac.yaml"),
    );
    expect(history.timeline.map((entry) => entry.year)).toEqual([
      1578, 1754, 1896, 1900, 1942, 1975, 2023,
    ]);
    for (const entry of history.timeline) {
      expect(entry.title.en.trim(), `${entry.year} title.en`).toBeTruthy();
      expect(entry.title.fil?.trim(), `${entry.year} title.fil`).toBeTruthy();
      expect(entry.description.en.trim(), `${entry.year} desc.en`).toBeTruthy();
      expect(
        entry.description.fil?.trim(),
        `${entry.year} desc.fil`,
      ).toBeTruthy();
    }

    expect(history.originCard.title.en.trim()).toBeTruthy();
    expect(history.originCard.title.fil?.trim()).toBeTruthy();
    expect(history.originCard.body.en.trim()).toBeTruthy();
    expect(history.originCard.body.fil?.trim()).toBeTruthy();
    expect(history.originCard.provenance.sourceTier).toBe(
      "folklore-historical",
    );
    expect(history.originCard.provenance.retrievedAt).toBe("2026-12-27");
    expect(history.originCard.body.en).toMatch(/Lumbak/);
    expect(history.originCard.body.en).toMatch(/Tagak/);
    expect(history.originCard.body.en).toMatch(/Bakaw/);
    expect(history.originCard.body.fil).toMatch(/Lumbak/);
    expect(history.originCard.body.fil).toMatch(/Tagak/);
    expect(history.originCard.body.fil).toMatch(/Bakaw/);
  });
});
