import { readFileSync } from "node:fs";
import { CHROME_MESSAGES, tChrome } from "@core/i18n/chrome";
import {
  getAlternatePaths,
  localizePath,
  resolveLegacyLangRedirect,
  stripLocalePrefix,
} from "@core/i18n/routes";
import {
  buildEditUrl,
  buildHistoryUrl,
  buildIssueUrl,
  buildMailtoFallback,
  formatCitation,
  type RepoRef,
} from "@core/lib/github";
import {
  buildProvenanceSummary,
  type DatasetProvenanceInput,
} from "@core/lib/provenance";
import {
  buildSearchIndex,
  getSearchSuggestions,
  highlightMatch,
  isFastService,
  searchServices,
} from "@core/lib/search";
import {
  getInternalServices,
  resolveLocalizedService,
} from "@core/lib/services";
import type { Category, Provenance, Service } from "@core/schemas";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

describe("bilingual routing & legacy ?lang=fil bridge", () => {
  it("mirrors EN and FIL paths, strips trailing slashes, and strips locale prefixes", () => {
    expect(localizePath("/service-details/birth-certificate", "fil")).toBe(
      "/fil/service-details/birth-certificate",
    );
    expect(localizePath("/service-details/birth-certificate/", "fil")).toBe(
      "/fil/service-details/birth-certificate",
    );
    expect(localizePath("/fil/budget", "en")).toBe("/budget");
    expect(localizePath("/fil/", "en")).toBe("/");
    expect(localizePath("/budget/", "fil")).toBe("/fil/budget");
    expect(localizePath("/", "fil")).toBe("/fil");
    expect(localizePath("/", "en")).toBe("/");
    expect(localizePath("/fil/budget", "fil")).toBe("/fil/budget");

    expect(stripLocalePrefix("/fil/budget")).toBe("/budget");
    expect(stripLocalePrefix("/fil")).toBe("/");
    expect(stripLocalePrefix("/fil/")).toBe("/");
    expect(stripLocalePrefix("/budget/")).toBe("/budget");
    expect(stripLocalePrefix("/budget")).toBe("/budget");

    expect(getAlternatePaths("/fil/budget")).toEqual({
      en: "/budget",
      fil: "/fil/budget",
    });
    expect(getAlternatePaths("/")).toEqual({
      en: "/",
      fil: "/fil",
    });
    expect(getAlternatePaths("/data-sources/")).toEqual({
      en: "/data-sources",
      fil: "/fil/data-sources",
    });
  });

  it("redirects legacy ?lang=fil bookmarks and ignores already-localized or non-fil requests", () => {
    expect(
      resolveLegacyLangRedirect(
        "/service-details/birth-certificate",
        "?lang=fil",
      ),
    ).toBe("/fil/service-details/birth-certificate");
    expect(
      resolveLegacyLangRedirect(
        "/service-details/birth-certificate/",
        "?lang=fil",
      ),
    ).toBe("/fil/service-details/birth-certificate");
    expect(resolveLegacyLangRedirect("/fil/budget", "?lang=fil")).toBeNull();
    expect(resolveLegacyLangRedirect("/fil/budget/", "?lang=fil")).toBeNull();
    expect(resolveLegacyLangRedirect("/", "?lang=fil")).toBe("/fil");
    expect(resolveLegacyLangRedirect("/services/business", "lang=fil")).toBe(
      "/fil/services/business",
    );
    expect(
      resolveLegacyLangRedirect("/services/business", "?lang=en"),
    ).toBeNull();
    expect(resolveLegacyLangRedirect("/services/business", "")).toBeNull();
    expect(
      resolveLegacyLangRedirect("/services/business", "?page=2"),
    ).toBeNull();
  });
});

describe("Wikipedia-style GitHub contribution URLs", () => {
  const repo: RepoRef = {
    owner: "betterbagac",
    name: "betterbagac",
    branch: "main",
  };

  it("builds exact edit and history URLs", () => {
    expect(
      buildEditUrl(repo, "src/site/content/services/birth-certificate.yaml"),
    ).toBe(
      "https://github.com/betterbagac/betterbagac/edit/main/src/site/content/services/birth-certificate.yaml",
    );
    expect(
      buildHistoryUrl(repo, "src/site/content/services/birth-certificate.yaml"),
    ).toBe(
      "https://github.com/betterbagac/betterbagac/commits/main/src/site/content/services/birth-certificate.yaml",
    );
    expect(
      buildEditUrl(repo, "/src/site/content/services/birth-certificate.yaml"),
    ).toBe(
      "https://github.com/betterbagac/betterbagac/edit/main/src/site/content/services/birth-certificate.yaml",
    );
  });

  it("builds pre-filled issue template URLs with record, page, current, proposed, and source", () => {
    const issueUrl = buildIssueUrl(repo, {
      template: "data-correction.yml",
      recordId: "services/birth-certificate#fee",
      pageUrl: "https://betterbagac.org/service-details/birth-certificate",
      currentValue: "₱150",
      proposedValue: "₱200",
      sourceUrl: "https://bagac.gov.ph/citizens-charter/",
    });
    expect(issueUrl).toContain(
      "https://github.com/betterbagac/betterbagac/issues/new?",
    );

    const parsed = new URL(issueUrl);
    expect(parsed.searchParams.get("template")).toBe("data-correction.yml");
    expect(parsed.searchParams.get("record")).toBe(
      "services/birth-certificate#fee",
    );
    expect(parsed.searchParams.get("page")).toBe(
      "https://betterbagac.org/service-details/birth-certificate",
    );
    expect(parsed.searchParams.get("current")).toBe("₱150");
    expect(parsed.searchParams.get("proposed")).toBe("₱200");
    expect(parsed.searchParams.get("source")).toBe(
      "https://bagac.gov.ph/citizens-charter/",
    );
    expect(issueUrl).toContain("birth-certificate");

    const minimal = buildIssueUrl(repo, {
      template: "missing-service-info.yml",
      recordId: "services/barangay-clearance",
    });
    expect(minimal).toContain("template=missing-service-info.yml");
    expect(minimal).toContain("record=services%2Fbarangay-clearance");
    expect(minimal).not.toContain("current=");

    const translation = buildIssueUrl(repo, {
      template: "filipino-translation.yml",
      recordId: "services/birth-certificate#description",
      proposedValue: "Sertipikadong kopya ng kapanganakan",
    });
    expect(translation).toContain("template=filipino-translation.yml");
  });

  it("builds mailto fallbacks with subject and structured body", () => {
    const mailto = buildMailtoFallback("volunteer@betterbagac.org", {
      subject: "Data correction: services/birth-certificate#fee",
      recordId: "services/birth-certificate#fee",
      pageUrl: "https://betterbagac.org/service-details/birth-certificate",
      currentValue: "₱150",
      proposedValue: "₱200",
      sourceUrl: "https://bagac.gov.ph/citizens-charter/",
    });
    expect(mailto.startsWith("mailto:volunteer@betterbagac.org?")).toBe(true);
    const query = new URLSearchParams(mailto.split("?")[1]);
    expect(query.get("subject")).toBe(
      "Data correction: services/birth-certificate#fee",
    );
    const body = query.get("body") ?? "";
    expect(body).toContain("services/birth-certificate#fee");
    expect(body).toContain(
      "https://betterbagac.org/service-details/birth-certificate",
    );
    expect(body).toContain("₱200");
    expect(body).toContain("https://bagac.gov.ph/citizens-charter/");

    const minimal = buildMailtoFallback("volunteer@betterbagac.org", {
      subject: "Question",
    });
    expect(minimal).toBe("mailto:volunteer@betterbagac.org?subject=Question");
    expect(buildMailtoFallback("volunteer@betterbagac.org", {})).toBe(
      "mailto:volunteer@betterbagac.org",
    );
  });

  it("formats verified and unverified provenance citations", () => {
    const verified = formatCitation({
      sourceName: "BLGF",
      sourceTier: "primary-official",
      retrievedAt: "2026-11-09",
      sourceUrl: "https://blgf.gov.ph/",
    });
    expect(verified).toContain("BLGF (retrieved 2026-11-09)");
    expect(verified).toContain("https://blgf.gov.ph/");

    const legacy = formatCitation({
      sourceName: "Legacy BetterBagac portal (source pending verification)",
      sourceTier: "unverified-legacy",
    });
    expect(legacy).toContain("source pending verification");
  });
});

describe("dual-language service search index", () => {
  const legacyProvenance: Provenance = {
    sourceName: "Legacy portal record (source pending verification)",
    sourceTier: "unverified-legacy",
  };

  const baseService = {
    office: { en: "Municipal Office" },
    isPartial: false,
    provenance: legacyProvenance,
  } satisfies Omit<Service, "slug" | "categoryId" | "title" | "description">;

  const birthCertificate: Service = {
    ...baseService,
    slug: "birth-certificate",
    categoryId: "certificates",
    title: { en: "Birth Certificate", fil: "Sertipiko ng Kapanganakan" },
    description: {
      en: "Get a certified true copy",
      fil: "Kumuha ng sertipikadong kopya",
    },
    office: { en: "Local Civil Registrar" },
    keywords: ["psa", "birth", "kapanganakan"],
    fee: { en: "₱150", fil: "₱150" },
    processingTime: { en: "Same day", fil: "Parehong araw" },
  };

  const businessPermit: Service = {
    ...baseService,
    slug: "business-permit-new",
    categoryId: "business",
    title: { en: "Business Permit", fil: "Permiso sa Negosyo" },
    description: {
      en: "Apply for a new business permit",
      fil: "Mag-apply para sa bagong permiso sa negosyo",
    },
    office: { en: "Business Permits and Licensing Office" },
    keywords: ["permit", "negosyo", "bplo", "business"],
  };

  const onlineRpt: Service = {
    ...baseService,
    slug: "online-rpt-billing",
    categoryId: "tax-payments",
    title: {
      en: "Real Property Tax Billing",
      fil: "Buwis sa Ari-arian (Amilyar)",
    },
    description: {
      en: "Pay real property tax online",
      fil: "Magbayad ng amilyar online",
    },
    office: { en: "Municipal Treasurer's Office" },
    keywords: ["rpt", "amilyar", "filipizen", "online"],
    externalUrl:
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    isOnline: true,
    isPartial: true,
  };

  const untranslated: Service = {
    ...baseService,
    slug: "barangay-clearance",
    categoryId: "certificates",
    title: { en: "Barangay Clearance" },
    description: { en: "Request a barangay clearance" },
    office: { en: "Barangay Hall" },
    keywords: ["clearance", "barangay"],
  };

  const services: Service[] = [
    birthCertificate,
    businessPermit,
    onlineRpt,
    untranslated,
  ];

  const categories: Category[] = [
    {
      id: "certificates",
      slug: "certificates",
      name: { en: "Certificates & Vital Records", fil: "Mga Sertipiko" },
      description: {
        en: "Official certificates",
        fil: "Mga opisyal na sertipiko",
      },
    },
    {
      id: "business",
      slug: "business",
      name: { en: "Business", fil: "Negosyo" },
      description: {
        en: "Business permits and taxes",
        fil: "Mga permiso at buwis sa negosyo",
      },
    },
    {
      id: "tax-payments",
      slug: "tax-payments",
      name: { en: "Taxes & Payments", fil: "Mga Buwis at Bayarin" },
      description: {
        en: "Tax payments",
        fil: "Mga bayad sa buwis",
      },
    },
  ];

  const index = buildSearchIndex(services, categories);

  it("builds entries preserving external URLs, online means, and EN/FIL paths", () => {
    const rpt = index.find((entry) => entry.slug === "online-rpt-billing");
    expect(rpt).toBeDefined();
    expect(rpt?.isOnline).toBe(true);
    expect(rpt?.externalUrl).toBe(
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    );
    expect(rpt?.hrefEn).toBe(
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    );
    expect(rpt?.hrefFil).toBe(
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    );
    expect(rpt?.titleFil).toBe("Buwis sa Ari-arian (Amilyar)");

    const birth = index.find((entry) => entry.slug === "birth-certificate");
    expect(birth?.hrefEn).toBe("/service-details/birth-certificate");
    expect(birth?.hrefFil).toBe("/fil/service-details/birth-certificate");
    expect(birth?.isOnline).toBe(false);
    expect(birth?.externalUrl).toBeUndefined();

    const fallback = index.find((entry) => entry.slug === "barangay-clearance");
    expect(fallback?.titleFil).toBe("Barangay Clearance");
    expect(fallback?.descFil).toBe("Request a barangay clearance");

    expect(birth?.feeEn).toBe("₱150");
    expect(birth?.feeFil).toBe("₱150");
    expect(birth?.processingTimeEn).toBe("Same day");
    expect(birth?.processingTimeFil).toBe("Parehong araw");
    expect(rpt?.feeEn).toBeUndefined();
    expect(rpt?.processingTimeEn).toBeUndefined();
  });

  it("matches fuzzy typo queries while rejecting unrelated terms", () => {
    expect(
      searchServices(index, "certifcate").map((entry) => entry.slug),
    ).toContain("birth-certificate");
    expect(
      searchServices(index, "buisness").map((entry) => entry.slug),
    ).toContain("business-permit-new");
    expect(
      searchServices(index, "sertipiko").map((entry) => entry.slug),
    ).not.toContain("business-permit-new");
    expect(searchServices(index, "nonexistent-term-xyz")).toEqual([]);
  });

  it("highlights matched segments, detects fast services, and suggests fuzzy matches", () => {
    const birth = index.find((entry) => entry.slug === "birth-certificate");
    expect(birth).toBeDefined();
    if (!birth) return;

    expect(highlightMatch("Birth Certificate", "cert")).toEqual([
      { text: "Birth ", match: false, start: 0 },
      { text: "Cert", match: true, start: 6 },
      { text: "ificate", match: false, start: 10 },
    ]);
    expect(highlightMatch("Birth Certificate", "")).toEqual([
      { text: "Birth Certificate", match: false, start: 0 },
    ]);
    expect(highlightMatch("Sertipiko ng Kapanganakan", "sertipiko")).toEqual([
      { text: "Sertipiko", match: true, start: 0 },
      { text: " ng Kapanganakan", match: false, start: 9 },
    ]);

    expect(isFastService(birth)).toBe(true);
    expect(
      isFastService({
        ...birth,
        processingTimeEn: undefined,
        processingTimeFil: "Same day release",
      }),
    ).toBe(true);
    expect(
      isFastService({
        ...birth,
        processingTimeEn: "3 working days",
        processingTimeFil: undefined,
      }),
    ).toBe(false);

    const popularSearches = [
      "senior citizen id",
      "birth certificate",
      "business permit",
    ];
    const suggestions = getSearchSuggestions(
      index,
      "senior",
      popularSearches,
      "en",
    );
    expect(suggestions).toContain("senior citizen id");
    expect(suggestions.length).toBeLessThanOrEqual(5);
    expect(new Set(suggestions.map((item) => item.toLowerCase())).size).toBe(
      suggestions.length,
    );
    expect(
      getSearchSuggestions(index, "certifcate", popularSearches, "en"),
    ).toContain("Birth Certificate");
    expect(
      getSearchSuggestions(index, "sertip", popularSearches, "fil"),
    ).toContain("Sertipiko ng Kapanganakan");
    expect(getSearchSuggestions(index, "", popularSearches, "en")).toEqual([]);
    expect(
      getSearchSuggestions(index, "zzzzqqqq", popularSearches, "en"),
    ).toEqual([]);
  });

  it("matches Filipino queries like sertipiko, amilyar, and negosyo", () => {
    expect(
      searchServices(index, "sertipiko").map((entry) => entry.slug),
    ).toContain("birth-certificate");
    expect(
      searchServices(index, "amilyar").map((entry) => entry.slug),
    ).toContain("online-rpt-billing");
    expect(
      searchServices(index, "negosyo").map((entry) => entry.slug),
    ).toContain("business-permit-new");
    expect(
      searchServices(index, "ari-arian").map((entry) => entry.slug),
    ).toContain("online-rpt-billing");
  });

  it("matches English queries like birth and permit, multi-token queries, and category names", () => {
    expect(searchServices(index, "birth").map((entry) => entry.slug)).toContain(
      "birth-certificate",
    );
    expect(
      searchServices(index, "permit").map((entry) => entry.slug),
    ).toContain("business-permit-new");
    expect(
      searchServices(index, "property tax").map((entry) => entry.slug),
    ).toContain("online-rpt-billing");
    expect(
      searchServices(index, "mga sertipiko").map((entry) => entry.slug),
    ).toEqual(
      expect.arrayContaining(["birth-certificate", "barangay-clearance"]),
    );

    const permitOnly = searchServices(index, "permit", "business");
    expect(permitOnly.map((entry) => entry.slug)).toEqual([
      "business-permit-new",
    ]);
    expect(searchServices(index, "sertipiko", "business")).toEqual([]);
    expect(searchServices(index, "")).toHaveLength(4);
    expect(searchServices(index, "nonexistent-term-xyz")).toEqual([]);
  });
});

describe("service localization fallback and internal route filtering", () => {
  const legacyProvenance: Provenance = {
    sourceName: "Legacy portal record (source pending verification)",
    sourceTier: "unverified-legacy",
  };

  const baseService = {
    categoryId: "certificates",
    office: { en: "Municipal Office" },
    isPartial: false,
    provenance: legacyProvenance,
  } satisfies Omit<Service, "slug" | "title" | "description">;

  const translatedService: Service = {
    ...baseService,
    slug: "birth-certificate",
    title: { en: "Birth Certificate", fil: "Sertipiko ng Kapanganakan" },
    description: { en: "Certified copy", fil: "Sertipikadong kopya" },
    office: { en: "Local Civil Registrar", fil: "Lokal na Civil Registrar" },
    fee: { en: "₱150", fil: "₱150" },
    steps: [
      {
        title: { en: "Prepare documents", fil: "Ihanda ang mga dokumento" },
        description: { en: "Bring valid ID", fil: "Magdala ng valid ID" },
      },
    ],
    requirements: [
      {
        title: { en: "Requirements", fil: "Mga Kinakailangan" },
        items: [{ en: "Valid ID", fil: "Valid na ID" }, { en: "Request form" }],
      },
    ],
    faqs: [
      {
        question: { en: "How long?", fil: "Gaano katagal?" },
        answer: { en: "Same day", fil: "Parehong araw" },
      },
    ],
    quickStats: [
      {
        label: { en: "Fee", fil: "Bayad" },
        value: { en: "₱150", fil: "₱150" },
      },
    ],
  };

  const untranslatedService: Service = {
    ...baseService,
    slug: "barangay-clearance",
    title: { en: "Barangay Clearance" },
    description: { en: "Request a clearance from the barangay" },
    office: { en: "Barangay Hall" },
    steps: [
      {
        title: { en: "Visit the barangay hall" },
        description: { en: "Ask for a clearance form" },
      },
    ],
    requirements: [{ en: "Valid ID" }],
    faqs: [
      {
        question: { en: "Is it free?" },
        answer: { en: "Fees vary by barangay" },
      },
    ],
  };

  const onlineServices: Service[] = [
    "online-new-business",
    "online-business-renewal",
    "online-business-billing",
    "online-rpt-billing",
    "online-payment-order",
  ].map((slug) => ({
    ...baseService,
    categoryId: "business",
    slug,
    title: { en: slug },
    description: { en: "Filipizen online billing" },
    externalUrl: `https://www.filipizen.com/partners/bataan_bagac/${slug}`,
    isOnline: true,
  }));

  it("falls back to English copy with isTranslationMissing when Filipino copy is absent", () => {
    const resolved = resolveLocalizedService(untranslatedService, "fil");
    expect(resolved.slug).toBe("barangay-clearance");
    expect(resolved.title).toBe("Barangay Clearance");
    expect(resolved.description).toBe("Request a clearance from the barangay");
    expect(resolved.office).toBe("Barangay Hall");
    expect(resolved.isTranslationMissing).toBe(true);
    expect(resolved.steps[0]?.title).toBe("Visit the barangay hall");
    expect(resolved.steps[0]?.description).toBe("Ask for a clearance form");
    expect(resolved.requirements[0]?.items).toEqual(["Valid ID"]);
    expect(resolved.faqs[0]?.question).toBe("Is it free?");
    expect(resolved.faqs[0]?.answer).toBe("Fees vary by barangay");
    expect(Object.values(resolved).every((value) => value !== undefined)).toBe(
      true,
    );
    expect(resolved.title).not.toBeUndefined();
    expect(resolved.description).not.toBeUndefined();
  });

  it("resolves Filipino and English copy with nested localized fields", () => {
    const fil = resolveLocalizedService(translatedService, "fil");
    expect(fil.title).toBe("Sertipiko ng Kapanganakan");
    expect(fil.description).toBe("Sertipikadong kopya");
    expect(fil.office).toBe("Lokal na Civil Registrar");
    expect(fil.fee).toBe("₱150");
    expect(fil.isTranslationMissing).toBe(false);
    expect(fil.steps[0]?.title).toBe("Ihanda ang mga dokumento");
    expect(fil.steps[0]?.description).toBe("Magdala ng valid ID");
    expect(fil.requirements[0]?.title).toBe("Mga Kinakailangan");
    expect(fil.requirements[0]?.items[1]).toBe("Request form");
    expect(fil.faqs[0]?.question).toBe("Gaano katagal?");
    expect(fil.faqs[0]?.answer).toBe("Parehong araw");
    expect(fil.quickStats[0]?.label).toBe("Bayad");

    const en = resolveLocalizedService(untranslatedService, "en");
    expect(en.title).toBe("Barangay Clearance");
    expect(en.isTranslationMissing).toBe(false);
    expect(en.steps[0]?.title).toBe("Visit the barangay hall");
    expect(en.requirements[0]?.items).toEqual(["Valid ID"]);

    const translatedButDescriptionMissing: Service = {
      ...untranslatedService,
      title: { en: "Barangay Clearance", fil: "Barangay Clearance" },
    };
    expect(
      resolveLocalizedService(translatedButDescriptionMissing, "fil")
        .isTranslationMissing,
    ).toBe(true);
  });

  it("excludes every external Filipizen service from internal route generation", () => {
    const all = [translatedService, untranslatedService, ...onlineServices];
    const internal = getInternalServices(all);
    expect(internal.map((service) => service.slug)).toEqual([
      "birth-certificate",
      "barangay-clearance",
    ]);
    expect(internal.every((service) => !service.externalUrl)).toBe(true);
    expect(onlineServices).toHaveLength(5);
  });
});

describe("provenance summary aggregation", () => {
  const legacy: Provenance = {
    sourceName: "Legacy records awaiting verification",
    sourceTier: "unverified-legacy",
  };

  const datasets: DatasetProvenanceInput[] = [
    {
      id: "services",
      label: "Services",
      records: [
        {
          provenance: {
            sourceName: "BLGF",
            sourceTier: "primary-official",
            retrievedAt: "2026-10-25",
            sourceUrl: "https://blgf.gov.ph/",
          },
          isPartial: false,
        },
        {
          provenance: {
            sourceName: "Municipal advisory",
            sourceTier: "official-social",
            retrievedAt: "2026-11-09",
          },
          isPartial: true,
        },
        { provenance: legacy, isPartial: true },
      ],
    },
    {
      id: "finance",
      label: "Finance",
      records: [
        {
          provenance: {
            sourceName: "BLGF",
            sourceTier: "primary-official",
            retrievedAt: "2026-10-01",
          },
          isPartial: false,
        },
      ],
    },
    {
      id: "news",
      label: "News",
      records: [
        {
          provenance: {
            sourceName: "News",
            sourceTier: "news-civic",
            retrievedAt: "2026-09-15",
          },
        },
        {
          provenance: {
            sourceName: "Folklore",
            sourceTier: "folklore-historical",
            retrievedAt: "2026-08-01",
          },
        },
      ],
    },
    {
      id: "empty",
      label: "Empty dataset",
      records: [],
    },
  ];

  const summary = buildProvenanceSummary(datasets);

  it("counts totals, verified, unverified legacy, partial records, tiers, and latest retrieval per dataset", () => {
    const services = summary.datasets.find((row) => row.id === "services");
    expect(services).toMatchObject({
      id: "services",
      label: "Services",
      total: 3,
      verified: 2,
      unverifiedLegacy: 1,
      partial: 2,
      latestRetrievedAt: "2026-11-09",
    });
    expect(services?.tiers).toEqual({
      "primary-official": 1,
      "official-social": 1,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 1,
    });

    const empty = summary.datasets.find((row) => row.id === "empty");
    expect(empty).toMatchObject({
      total: 0,
      verified: 0,
      unverifiedLegacy: 0,
      partial: 0,
      latestRetrievedAt: null,
    });
    expect(empty?.tiers).toEqual({
      "primary-official": 0,
      "official-social": 0,
      "news-civic": 0,
      "folklore-historical": 0,
      "unverified-legacy": 0,
    });
  });

  it("aggregates overall totals across all datasets with the latest retrieval date", () => {
    expect(summary).toMatchObject({
      total: 6,
      verified: 5,
      unverifiedLegacy: 1,
      partial: 2,
      latestRetrievedAt: "2026-11-09",
    });
    expect(summary.tiers).toEqual({
      "primary-official": 2,
      "official-social": 1,
      "news-civic": 1,
      "folklore-historical": 1,
      "unverified-legacy": 1,
    });
    expect(summary.datasets).toHaveLength(4);
  });

  it("counts records with missing provenance conservatively as unverified", () => {
    const conservative = buildProvenanceSummary([
      {
        id: "categories",
        label: "Categories",
        records: [{ isPartial: false }],
      },
    ]);
    expect(conservative.unverifiedLegacy).toBe(1);
    expect(conservative.verified).toBe(0);
    expect(conservative.tiers["unverified-legacy"]).toBe(1);
  });
});

describe("core i18n chrome dictionary and interpolation", () => {
  it("provides EN and FIL copy for every key and interpolates parameters", () => {
    const enKeys = Object.keys(CHROME_MESSAGES.en).sort();
    const filKeys = Object.keys(CHROME_MESSAGES.fil).sort();
    expect(filKeys).toEqual(enKeys);
    for (const key of enKeys) {
      expect(CHROME_MESSAGES.en[key]?.trim().length).toBeGreaterThan(0);
      expect(CHROME_MESSAGES.fil[key]?.trim().length).toBeGreaterThan(0);
    }

    expect(tChrome("en", "nav.services")).toBe("Services");
    expect(tChrome("fil", "nav.services")).toBe("Mga Serbisyo");

    const notice = tChrome("en", "site.independentNotice", {
      municipality: "Testville",
      province: "Test Province",
    });
    expect(notice).toContain("Testville");
    expect(notice).toContain("Test Province");
    expect(notice).not.toContain("{municipality}");
    expect(notice).not.toContain("{province}");

    const emailFallback = tChrome("en", "civicFact.emailFallback", {
      email: "volunteer@example.org",
    });
    expect(emailFallback).toContain("volunteer@example.org");
    expect(emailFallback).not.toContain("{email}");
  });

  it("covers navigation, provenance, search, DPWH, live states, partial notices, data-sources, and legal notices", () => {
    const requiredKeys = [
      "nav.services",
      "nav.government",
      "nav.budget",
      "nav.statistics",
      "hotline.emergency",
      "footer.contentLicense",
      "wiki.read",
      "wiki.edit",
      "wiki.history",
      "wiki.report",
      "civicFact.tier.primary-official",
      "civicFact.tier.official-social",
      "civicFact.tier.news-civic",
      "civicFact.tier.folklore-historical",
      "civicFact.tier.unverified-legacy",
      "civicFact.verifySource",
      "civicFact.copyCitation",
      "civicFact.emailFallback",
      "search.placeholder",
      "search.noResults",
      "dpwh.loadMore",
      "dpwh.empty",
      "live.live",
      "live.fetching",
      "live.unavailable",
      "live.retry",
      "service.partialNotice",
      "dataSources.stage.discover",
      "dataSources.stage.stage",
      "dataSources.stage.review",
      "dataSources.stage.publish",
      "legal.englishOnlyNotice",
      "accessibility.workingToward",
    ];
    for (const key of requiredKeys) {
      expect(tChrome("en", key), `missing EN key ${key}`).not.toBe(key);
      expect(tChrome("fil", key), `missing FIL key ${key}`).not.toBe(key);
    }
    expect(tChrome("en", "live.unavailable")).toBe("Unavailable");
    expect(tChrome("en", "live.retry")).toBe("Retry");
    expect(tChrome("en", "wiki.edit")).toBe("Edit this page");
    expect(tChrome("en", "wiki.history")).toBe("View history");
    expect(tChrome("en", "wiki.report")).toBe("Report issue");
  });
});

describe("GitHub issue form templates", () => {
  const templateFiles = [
    "data-correction.yml",
    "missing-service-info.yml",
    "filipino-translation.yml",
  ];

  it.each(templateFiles)(
    "%s is a valid GitHub issue form exposing record, page, current, proposed, and source field IDs",
    (file) => {
      const parsed = yaml.load(
        readFileSync(`.github/ISSUE_TEMPLATE/${file}`, "utf8"),
      ) as {
        name?: string;
        description?: string;
        body?: Array<{
          type?: string;
          id?: string;
          attributes?: Record<string, unknown>;
        }>;
      };
      expect(parsed.name?.trim().length).toBeGreaterThan(0);
      expect(parsed.description?.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(parsed.body)).toBe(true);
      const ids = parsed.body
        ?.map((field) => field.id)
        .filter((id): id is string => Boolean(id));
      expect(ids).toEqual(
        expect.arrayContaining([
          "record",
          "page",
          "current",
          "proposed",
          "source",
        ]),
      );
    },
  );
});
