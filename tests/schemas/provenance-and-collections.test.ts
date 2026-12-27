import {
  BilingualTextSchema,
  CategorySchema,
  DpwhDatasetSchema,
  DpwhProjectSchema,
  FinanceSchema,
  GovernmentSchema,
  HistorySchema,
  LegislativeSchema,
  MunicipalityConfigSchema,
  NewsSchema,
  ProvenanceSchema,
  ServiceSchema,
  SourceTier,
  StatisticsSchema,
} from "@core/schemas";
import { siteConfig } from "@site/municipality.config";
import { describe, expect, it } from "vitest";

const verifiedProvenance = {
  sourceName: "BLGF",
  sourceTier: "primary-official",
  sourceUrl: "https://blgf.gov.ph/",
  retrievedAt: "2026-11-09",
} as const;

const legacyProvenance = {
  sourceName: "Legacy BetterBagac catalog",
  sourceTier: "unverified-legacy",
} as const;

describe("BilingualTextSchema & SourceTier", () => {
  it("requires an English string and allows an optional Filipino string", () => {
    expect(
      BilingualTextSchema.safeParse({ en: "Birth Certificate" }).success,
    ).toBe(true);
    expect(
      BilingualTextSchema.safeParse({
        en: "Birth Certificate",
        fil: "Sertipiko ng Kapanganakan",
      }).success,
    ).toBe(true);
    expect(BilingualTextSchema.safeParse({ fil: "Sertipiko" }).success).toBe(
      false,
    );
    expect(BilingualTextSchema.safeParse({ en: "" }).success).toBe(false);
    expect(BilingualTextSchema.safeParse({ en: "X", fil: "" }).success).toBe(
      false,
    );
  });

  it("enumerates the five source tiers", () => {
    for (const tier of [
      "primary-official",
      "official-social",
      "news-civic",
      "folklore-historical",
      "unverified-legacy",
    ] as const) {
      expect(SourceTier.safeParse(tier).success).toBe(true);
    }
    expect(SourceTier.safeParse("official").success).toBe(false);
  });
});

describe("ProvenanceSchema", () => {
  it("rejects missing retrievedAt for every verified source tier", () => {
    for (const sourceTier of [
      "primary-official",
      "official-social",
      "news-civic",
      "folklore-historical",
    ] as const) {
      expect(
        ProvenanceSchema.safeParse({
          sourceName: "Official source",
          sourceTier,
          sourceUrl: "https://example.gov.ph/",
        }).success,
        sourceTier,
      ).toBe(false);
    }
  });

  it("accepts ISO YYYY-MM-DD retrievedAt and rejects malformed dates", () => {
    for (const sourceTier of [
      "primary-official",
      "official-social",
      "news-civic",
      "folklore-historical",
    ] as const) {
      expect(
        ProvenanceSchema.safeParse({
          sourceName: "Official source",
          sourceTier,
          sourceUrl: "https://example.gov.ph/",
          retrievedAt: "2026-11-09",
        }).success,
        sourceTier,
      ).toBe(true);
    }

    for (const badDate of [
      "2026-11-9",
      "11/09/2026",
      "2026-02-30",
      "2026-13-01",
      "today",
    ]) {
      expect(
        ProvenanceSchema.safeParse({
          ...verifiedProvenance,
          retrievedAt: badDate,
        }).success,
        badDate,
      ).toBe(false);
    }
  });

  it("allows omitting retrievedAt only for unverified-legacy", () => {
    expect(ProvenanceSchema.safeParse(legacyProvenance).success).toBe(true);
    expect(
      ProvenanceSchema.safeParse({
        ...legacyProvenance,
        retrievedAt: "2026-11-09",
      }).success,
    ).toBe(true);
    expect(
      ProvenanceSchema.safeParse({
        ...legacyProvenance,
        retrievedAt: "not-a-date",
      }).success,
    ).toBe(false);
    expect(
      ProvenanceSchema.safeParse({
        sourceTier: "unverified-legacy",
        retrievedAt: "2026-11-09",
      }).success,
    ).toBe(false);
    expect(
      ProvenanceSchema.safeParse({
        ...verifiedProvenance,
        sourceUrl: "not-a-url",
      }).success,
    ).toBe(false);
  });
});

describe("ServiceSchema", () => {
  const minimalService = {
    id: "birth-certificate",
    slug: "birth-certificate",
    categoryId: "certificates",
    title: { en: "Birth Certificate" },
    description: { en: "Get a certified copy of a birth certificate." },
    office: "Local Civil Registrar",
    isPartial: false,
    provenance: verifiedProvenance,
  };

  it("accepts a minimal service and optional bilingual fields", () => {
    const parsed = ServiceSchema.safeParse(minimalService);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.slug).toBe("birth-certificate");
      expect(parsed.data.title.fil).toBeUndefined();
    }

    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        title: { en: "Birth Certificate", fil: "Sertipiko ng Kapanganakan" },
        description: {
          en: "Get a certified copy.",
          fil: "Kumuha ng sertipikadong kopya.",
        },
      }).success,
    ).toBe(true);
  });

  it("rejects .html slugs and invalid slugs", () => {
    for (const badSlug of [
      "birth-certificate.html",
      "Birth-Certificate",
      "birth certificate",
      "-birth-certificate",
      "birth-certificate-",
      "birth--certificate",
      "birth_certificate",
      "",
    ]) {
      expect(
        ServiceSchema.safeParse({ ...minimalService, slug: badSlug }).success,
        badSlug,
      ).toBe(false);
    }
  });

  it("requires categoryId, bilingual title/description, office, isPartial, and provenance", () => {
    const requiredKeys = [
      "slug",
      "categoryId",
      "title",
      "description",
      "office",
      "isPartial",
      "provenance",
    ] as const;

    for (const key of requiredKeys) {
      const candidate: Record<string, unknown> = { ...minimalService };
      delete candidate[key];
      expect(ServiceSchema.safeParse(candidate).success, key).toBe(false);
    }

    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        title: { fil: "Sertipiko ng Kapanganakan" },
      }).success,
    ).toBe(false);
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        description: "Plain string description",
      }).success,
    ).toBe(false);
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        provenance: {
          sourceName: "BLGF",
          sourceTier: "primary-official",
          sourceUrl: "https://blgf.gov.ph/",
        },
      }).success,
    ).toBe(false);
  });

  it("accepts every optional guide field for internal and external services", () => {
    const parsed = ServiceSchema.safeParse({
      ...minimalService,
      keywords: ["birth", "psa", "sertipiko"],
      fee: "₱150",
      processingTime: "15-30 minutes",
      officeLocation: "2nd Floor, Municipal Hall",
      officeHours: "Mon-Fri, 8:00 AM - 5:00 PM",
      steps: [
        {
          title: "Prepare documents",
          description: "Bring a valid government-issued ID.",
        },
        "Visit the office",
      ],
      requirements: [
        {
          title: "If you are the owner",
          items: ["Valid government-issued ID", "Payment of ₱150"],
        },
        "Authorization letter for representatives",
      ],
      faqs: [
        {
          question: "Can I request online?",
          answer: "No. Requests are made in person.",
        },
      ],
      relatedSlugs: ["marriage-certificate", "death-certificate"],
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.steps).toHaveLength(2);
      expect(parsed.data.relatedSlugs).toEqual([
        "marriage-certificate",
        "death-certificate",
      ]);
    }

    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        slug: undefined,
        externalUrl:
          "https://www.filipizen.com/partners/bataan_bagac/po/billing",
        isOnline: true,
      }).success,
    ).toBe(true);
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        externalUrl:
          "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
        isOnline: true,
      }).success,
    ).toBe(true);
  });

  it("rejects .html external URLs, invalid URLs, and .html related slugs", () => {
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        externalUrl: "https://example.gov.ph/service.html",
      }).success,
    ).toBe(false);
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        externalUrl: "not-a-url",
      }).success,
    ).toBe(false);
    expect(
      ServiceSchema.safeParse({
        ...minimalService,
        relatedSlugs: ["marriage-certificate.html"],
      }).success,
    ).toBe(false);
  });
});

describe("MunicipalityConfigSchema & Bagac siteConfig", () => {
  it("validates against MunicipalityConfigSchema with MIT code and CC0 1.0 content license", () => {
    const parsed = MunicipalityConfigSchema.parse(siteConfig);

    expect(parsed.license.code).toBe("MIT");
    expect(parsed.license.content).toBe("CC0 1.0");
    expect(parsed.author).toBe("BetterBagac Volunteers");
    expect(parsed.project.volunteerEmail).toBe("volunteer@betterbagac.org");
    expect(parsed.volunteerEmail).toBe("volunteer@betterbagac.org");
    expect(parsed.repo).toEqual({
      owner: "betterbagac",
      name: "betterbagac",
      branch: "main",
    });
  });

  it("preserves verified Bagac identity, channels, coordinates, links, and palette", () => {
    const parsed = MunicipalityConfigSchema.parse(siteConfig);

    expect(parsed.municipality).toEqual({
      name: "Bagac",
      province: "Bataan",
      officialName: "Municipality of Bagac",
      lguName: "LGU Bagac",
    });
    expect(parsed.municipalityName).toBe("Bagac");
    expect(parsed.province).toBe("Bataan");
    expect(parsed.fullName).toBe("BetterBagac.org");
    expect(parsed.domain).toBe("betterbagac.org");
    expect(parsed.url).toBe("https://betterbagac.org");

    expect(parsed.contact).toMatchObject({
      email: "ronmichaelalexisdelrosario@gmail.com",
      mobile: "09608848515",
      mobileDisplay: "0960 884 8515",
      phone: "0476120424",
      phoneDisplay: "(047) 612-0424",
      hours: "Mon-Fri: 8:00 AM - 5:00 PM",
      address: "Governor J.J. Linao Road, Bagac, Bataan 2107",
    });
    expect(parsed.geo).toEqual({
      latitude: 14.5951,
      longitude: 120.3918,
      label: "Bagac, Bataan",
      mapBbox: [120.3718, 14.5801, 120.4118, 14.6101],
      barangayLookupUrl: "https://public.jmrecondo.com/v1/geo/contains",
    });
    expect(parsed.hotlines).toEqual({ emergency: "911", redCross: "143" });
    expect(parsed.links).toMatchObject({
      publicRecord: "https://transparency.betterbagac.org/",
      officialPortal: "https://bagac.gov.ph/",
      facebook: "https://www.facebook.com/LGUbagac",
      transparencySeal: "https://bagac.gov.ph/transparency-seal/",
      citizensCharter: "https://bagac.gov.ph/citizens-charter/",
      sangguniangBayan: "https://bagac.gov.ph/the-sanguniang-bayan/",
      contactUs: "https://bagac.gov.ph/contact-us/",
      industries: "https://bagac.gov.ph/industries/",
      openData: "https://data.gov.ph",
      foi: "https://www.foi.gov.ph/",
      blgf: "https://blgf.gov.ph/",
      cmci: "https://cmci.dti.gov.ph/",
      dpwh: "https://transparency.dpwh.gov.ph/",
      psa: "https://psa.gov.ph/",
      ordinances: "https://ordinances.ph/search",
      privacyCommission: "https://www.privacy.gov.ph",
    });
    expect(parsed.links.filipizen).toEqual({
      businessBilling:
        "https://www.filipizen.com/partners/bataan_bagac/bpls/billing",
      newBusiness:
        "https://www.filipizen.com/partners/bataan_bagac/bpls/newbusiness",
      renewBusiness:
        "https://www.filipizen.com/partners/bataan_bagac/bpls/renewbusiness",
      realPropertyTax:
        "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
      paymentOrder:
        "https://www.filipizen.com/partners/bataan_bagac/po/billing",
    });

    expect(parsed.themeColor).toBe("#9A3D24");
    expect(parsed.chartPalette).toEqual([
      "#9A3D24",
      "#2B1D14",
      "#1F5E48",
      "#B08D4F",
      "#3D5A6C",
      "#C26D3A",
      "#5E4B3C",
      "#7A8C6E",
    ]);
    expect(parsed.assets.logo).toBe(
      "/assets/images/logo/betterbagac-logo-long.svg",
    );
    expect(parsed.assets.logoWhite).toBe(
      "/assets/images/logo/betterbagac-logo-long-white.svg",
    );
    expect(parsed.assets.mark).toBe("/assets/images/logo/betterbagac-mark.svg");
    expect(parsed.assets.markWhite).toBe(
      "/assets/images/logo/betterbagac-mark-white.svg",
    );
    expect(parsed.assets.favicon).toBe("/assets/images/logo/favicon.svg");
    expect(parsed.assets.openGraph).toBe(
      "/assets/images/banners/opengraph.png",
    );
    expect(parsed.costToPeople).toBe("₱0");
  });

  it("rejects incomplete or malformed municipality configs", () => {
    expect(MunicipalityConfigSchema.safeParse({}).success).toBe(false);
    expect(
      MunicipalityConfigSchema.safeParse({
        ...siteConfig,
        author: "",
      }).success,
    ).toBe(false);
    expect(
      MunicipalityConfigSchema.safeParse({
        ...siteConfig,
        project: {
          ...siteConfig.project,
          volunteerEmail: "not-an-email",
        },
      }).success,
    ).toBe(false);
    expect(
      MunicipalityConfigSchema.safeParse({
        ...siteConfig,
        chartPalette: ["terracotta"],
      }).success,
    ).toBe(false);
    expect(
      MunicipalityConfigSchema.safeParse({
        ...siteConfig,
        license: { code: "Apache-2.0", content: "CC-BY-4.0" },
      }).success,
    ).toBe(false);
  });
});

describe("CategorySchema", () => {
  it("requires bilingual name and description and allows ordering metadata", () => {
    const parsed = CategorySchema.safeParse({
      id: "certificates",
      slug: "certificates",
      name: {
        en: "Certificates & Vital Records",
        fil: "Mga Sertipiko at Vital Records",
      },
      description: {
        en: "Official documents for birth, death, marriage, and other vital records.",
        fil: "Mga opisyal na dokumento para sa kapanganakan, kamatayan, at kasal.",
      },
      badgeText: { en: "Certificates", fil: "Mga Sertipiko" },
      icon: "file-text",
      order: 1,
    });
    expect(parsed.success).toBe(true);

    expect(
      CategorySchema.safeParse({
        name: { en: "Certificates" },
        description: { en: "Documents." },
      }).success,
    ).toBe(true);
    expect(
      CategorySchema.safeParse({
        name: { fil: "Mga Sertipiko" },
        description: { en: "Documents." },
      }).success,
    ).toBe(false);
    expect(
      CategorySchema.safeParse({ name: { en: "Certificates" } }).success,
    ).toBe(false);
  });
});

describe("FinanceSchema", () => {
  const finance = {
    fiscalYear: 2024,
    receipts: {
      local: 56_629_050.08,
      external: 181_146_233.21,
      total: 237_775_283.29,
    },
    expenditure: 184_362_276.65,
    netOperating: 53_413_006.64,
    provenance: verifiedProvenance,
  };

  it("validates BLGF receipts and expenditures with provenance", () => {
    const parsed = FinanceSchema.safeParse(finance);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.receipts.total).toBe(237_775_283.29);
      expect(parsed.data.expenditure).toBe(184_362_276.65);
    }
  });

  it("rejects missing provenance and negative amounts", () => {
    const withoutProvenance: Record<string, unknown> = { ...finance };
    delete withoutProvenance.provenance;
    expect(FinanceSchema.safeParse(withoutProvenance).success).toBe(false);
    expect(
      FinanceSchema.safeParse({
        ...finance,
        expenditure: -1,
      }).success,
    ).toBe(false);
  });
});

describe("DpwhProjectSchema & DpwhDatasetSchema", () => {
  const project = {
    id: "26CO0035",
    name: "Construction of Multi-Purpose Building, Barangay Saysain",
    location: "Bagac, Bataan",
    category: "Buildings and Facilities",
    contractor: "Not yet awarded",
    cost: 0,
    status: 0,
    statusLabel: "For Procurement",
    date: null,
    year: 2026,
  };

  const dataset = {
    summary: {
      totalProjects: 1,
      totalCost: 0,
      completedProjects: 0,
      ongoingProjects: 0,
      forProcurementProjects: 1,
      implementingAgency:
        "DPWH Bataan 2nd and 3rd District Engineering Offices",
    },
    projects: [project],
    provenance: {
      sourceName: "DPWH Transparency Portal",
      sourceTier: "primary-official",
      sourceUrl: "https://transparency.dpwh.gov.ph/",
      retrievedAt: "2026-10-25",
    },
  };

  it("validates individual DPWH rows and the complete dataset", () => {
    expect(DpwhProjectSchema.safeParse(project).success).toBe(true);
    const parsed = DpwhDatasetSchema.safeParse(dataset);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.projects).toHaveLength(1);
      expect(parsed.data.summary.forProcurementProjects).toBe(1);
    }
  });

  it("rejects negative costs and missing provenance or project arrays", () => {
    expect(DpwhProjectSchema.safeParse({ ...project, cost: -10 }).success).toBe(
      false,
    );
    expect(DpwhProjectSchema.safeParse({ ...project, name: "" }).success).toBe(
      false,
    );
    const withoutProvenance: Record<string, unknown> = { ...dataset };
    delete withoutProvenance.provenance;
    expect(DpwhDatasetSchema.safeParse(withoutProvenance).success).toBe(false);
    expect(
      DpwhDatasetSchema.safeParse({ ...dataset, projects: "none" }).success,
    ).toBe(false);
  });
});

describe("StatisticsSchema", () => {
  const statistics = {
    population: 32799,
    populationCensusYear: 2024,
    areaKm2: 231.2,
    incomeClass: "2nd",
    barangays: [
      { name: "Pag-asa", population: 3729 },
      { name: "Parang", population: 3480 },
    ],
    populationTrend: [
      { year: 1990, population: 18241 },
      { year: 2024, population: 32799 },
    ],
    poverty: [
      { year: 2021, rate: 12.46, source: "PSA small area estimate" },
      { year: 2023, rate: 10.79, source: "PSA small area estimate" },
    ],
    cmci: {
      years: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
      overall: {
        ranks: [172, 655, 246, 166, 200, 218, 116, 359, 44],
        scores: [26.06, 27.23, null, 38.19, 38.39, 33.01, 32.85, 27.67, 35.08],
      },
      pillars: [
        {
          id: "economic-dynamism",
          name: "Economic Dynamism",
          scores: [
            7.7927,
            2.9825,
            null,
            6.5178,
            5.8978,
            4.8484,
            5.0069,
            3.4251,
            4.4403,
          ],
          ranks: [197, 656, 430, 32, 257, 338, 245, 351, 247],
          rank2024: 247,
        },
      ],
      note: "Scores are not directly comparable across years.",
    },
    provenance: legacyProvenance,
  };

  it("validates population, barangay, poverty, and CMCI data", () => {
    const parsed = StatisticsSchema.safeParse(statistics);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.population).toBe(32799);
      expect(parsed.data.barangays).toHaveLength(2);
      expect(parsed.data.cmci?.years).toHaveLength(9);
      expect(parsed.data.poverty?.[0]?.rate).toBe(12.46);
    }
  });

  it("rejects missing provenance, missing population, and invalid rates", () => {
    const withoutProvenance: Record<string, unknown> = { ...statistics };
    delete withoutProvenance.provenance;
    expect(StatisticsSchema.safeParse(withoutProvenance).success).toBe(false);
    const withoutPopulation: Record<string, unknown> = { ...statistics };
    delete withoutPopulation.population;
    expect(StatisticsSchema.safeParse(withoutPopulation).success).toBe(false);
    expect(
      StatisticsSchema.safeParse({
        ...statistics,
        poverty: [{ year: 2023, rate: 120 }],
      }).success,
    ).toBe(false);
  });
});

describe("LegislativeSchema", () => {
  const ordinance = {
    id: "bagac-ao-06-s2025",
    kind: "ordinance",
    number: "Appropriation Ordinance No. 06, Series of 2025",
    title: {
      en: "Annual Budget of the Municipality of Bagac for Fiscal Year 2026",
    },
    subject: "Budget & Appropriations",
    year: 2025,
    status: "Valid but inoperative in part",
    statusNote: "Declared during the 30th Regular Session on 9 February 2026.",
    provenance: {
      sourceName: "1Bataan — Sangguniang Panlalawigan session report",
      sourceTier: "news-civic",
      sourceUrl:
        "https://1bataan.com/bataan-sp-pushes-stronger-veterinary-services-education-pact-and-local-ordinance-reviews/",
      retrievedAt: "2026-10-25",
    },
  };

  it("validates ordinances and resolutions with provenance", () => {
    expect(LegislativeSchema.safeParse(ordinance).success).toBe(true);
    expect(
      LegislativeSchema.safeParse({
        ...ordinance,
        kind: "resolution",
        title: "Resolution endorsing a local program",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid kinds, missing provenance, and missing operators", () => {
    expect(
      LegislativeSchema.safeParse({ ...ordinance, kind: "bill" }).success,
    ).toBe(false);
    expect(
      LegislativeSchema.safeParse({ ...ordinance, number: "" }).success,
    ).toBe(false);
    const withoutProvenance: Record<string, unknown> = { ...ordinance };
    delete withoutProvenance.provenance;
    expect(LegislativeSchema.safeParse(withoutProvenance).success).toBe(false);
  });
});

describe("NewsSchema", () => {
  const summaryOnly = {
    slug: "temporary-suspension-of-operations",
    title: {
      en: "Temporary Suspension of Operations",
      fil: "Pansamantalang Pagsuspinde ng Operasyon",
    },
    summary: {
      en: "Operations of a beach house in Barangay Pag-asa were suspended.",
      fil: "Sinuspinde ang operasyon ng isang beach house sa Barangay Pag-asa.",
    },
    date: "2026-02-02",
    category: "Advisory",
    provenance: legacyProvenance,
  };

  it("accepts summary-only items with an optional bilingual body", () => {
    const parsed = NewsSchema.safeParse(summaryOnly);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.body).toBeUndefined();
    }

    expect(
      NewsSchema.safeParse({
        ...summaryOnly,
        body: {
          en: "Full announcement text.",
          fil: "Buong teksto ng anunsyo.",
        },
      }).success,
    ).toBe(true);
  });

  it("rejects missing summary, missing provenance, and incomplete body", () => {
    const withoutSummary: Record<string, unknown> = { ...summaryOnly };
    delete withoutSummary.summary;
    expect(NewsSchema.safeParse(withoutSummary).success).toBe(false);
    const withoutProvenance: Record<string, unknown> = { ...summaryOnly };
    delete withoutProvenance.provenance;
    expect(NewsSchema.safeParse(withoutProvenance).success).toBe(false);
    expect(
      NewsSchema.safeParse({
        ...summaryOnly,
        body: { fil: "Teksto lamang." },
      }).success,
    ).toBe(false);
  });
});

describe("GovernmentSchema", () => {
  const government = {
    officials: [
      {
        name: "Hon. Ron Michael Alexis R. Del Rosario",
        position: "Municipal Mayor",
        branch: "executive",
        email: "ronmichaelalexisdelrosario@gmail.com",
        phone: "0960 884 8515",
      },
      {
        name: "Hon. Rommel V. Del Rosario",
        position: "Municipal Vice Mayor",
        branch: "executive",
      },
      {
        name: "Hon. Alex J. Bantugan",
        position: "Sangguniang Bayan Member",
        branch: "legislative",
        committee: "Women, Family, and Social Welfare",
      },
    ],
    barangays: [
      {
        name: "Atilano L. Ricardo",
        captain: "Eliver M. Seramines",
      },
      {
        name: "Bagumbayan",
        captain: "Ronal R. Llait",
        phone: "0910 617 6627",
      },
    ],
    offices: [
      {
        name: "Municipal Hall",
        serviceSlugs: ["general-services", "human-resource"],
      },
    ],
    provenance: legacyProvenance,
  };

  it("validates officials, barangays, and offices", () => {
    const parsed = GovernmentSchema.safeParse(government);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.officials).toHaveLength(3);
      expect(parsed.data.barangays).toHaveLength(2);
      expect(parsed.data.barangays[1]?.phone).toBe("0910 617 6627");
    }
  });

  it("rejects officials without a role and incomplete government records", () => {
    expect(
      GovernmentSchema.safeParse({
        ...government,
        officials: [{ name: "Hon. Example" }],
      }).success,
    ).toBe(false);
    const withoutBarangays: Record<string, unknown> = { ...government };
    delete withoutBarangays.barangays;
    expect(GovernmentSchema.safeParse(withoutBarangays).success).toBe(false);
    const withoutProvenance: Record<string, unknown> = { ...government };
    delete withoutProvenance.provenance;
    expect(GovernmentSchema.safeParse(withoutProvenance).success).toBe(false);
  });
});

describe("HistorySchema", () => {
  const history = {
    timeline: [
      {
        year: 1578,
        title: {
          en: "Founded by Franciscan Fathers",
          fil: "Itinatag ng mga Pransiskano",
        },
        description: {
          en: "The town was founded and formed part of the Corregimiento de Mariveles.",
          fil: "Itinatag ang bayan at naging bahagi ito ng Corregimiento de Mariveles.",
        },
      },
      {
        year: 1942,
        title: { en: "Bataan Death March", fil: "Bataan Death March" },
        description: {
          en: "Bagac became one of the starting points of the Death March.",
          fil: "Naging isa ang Bagac sa mga panimulang punto ng Death March.",
        },
      },
    ],
    originCard: {
      title: { en: "Why It's Called Bagac", fil: "Bakit Bagac ang Tawag" },
      body: {
        en: "Local oral history tells the story of Lumbak and Tagak and the Bakaw mangrove.",
        fil: "Ayon sa lokal na oral history, ang kuwento nina Lumbak at Tagak at ang bakaw.",
      },
      provenance: {
        sourceName: "Local oral history and folklore",
        sourceTier: "folklore-historical",
        retrievedAt: "2026-11-09",
      },
    },
    provenance: legacyProvenance,
  };

  it("validates bilingual timeline entries and the origin folklore card", () => {
    const parsed = HistorySchema.safeParse(history);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.timeline).toHaveLength(2);
      expect(parsed.data.originCard.provenance.sourceTier).toBe(
        "folklore-historical",
      );
    }
  });

  it("rejects origin folklore without provenance or retrievedAt", () => {
    expect(
      HistorySchema.safeParse({
        ...history,
        originCard: { ...history.originCard, provenance: undefined },
      }).success,
    ).toBe(false);
    expect(
      HistorySchema.safeParse({
        ...history,
        originCard: {
          ...history.originCard,
          provenance: {
            sourceName: "Local oral history and folklore",
            sourceTier: "folklore-historical",
          },
        },
      }).success,
    ).toBe(false);
    expect(
      HistorySchema.safeParse({
        ...history,
        timeline: [{ year: 1578, title: { en: "Only a title" } }],
      }).success,
    ).toBe(false);
  });
});
