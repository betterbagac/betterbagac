import { z } from "zod";
import {
  BilingualTextSchema,
  IsoDateSchema,
  LocalizedTextSchema,
  ProvenanceSchema,
} from "./provenance";

export const SlugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slugs must be lowercase letters and numbers separated by single hyphens",
  );

const HttpUrlSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Expected an HTTP(S) URL");

const NoHtmlHttpUrlSchema = HttpUrlSchema.refine(
  (value) => !/\.html?(?:$|[?#])/i.test(value),
  "HTML page URLs are not allowed; use a clean route or resource URL",
);

export const CategorySchema = z.object({
  id: z.string().trim().min(1).optional(),
  slug: SlugSchema.optional(),
  name: BilingualTextSchema,
  description: BilingualTextSchema,
  badgeText: LocalizedTextSchema.optional(),
  icon: z.string().trim().min(1).optional(),
  order: z.number().int().nonnegative().optional(),
});
export type Category = z.infer<typeof CategorySchema>;

export const ServiceStepSchema = z.union([
  LocalizedTextSchema,
  z.object({
    title: LocalizedTextSchema,
    description: LocalizedTextSchema.optional(),
    isFinal: z.boolean().optional(),
  }),
]);
export type ServiceStep = z.infer<typeof ServiceStepSchema>;

export const ServiceRequirementSchema = z.union([
  LocalizedTextSchema,
  z.object({
    title: LocalizedTextSchema,
    items: z.array(LocalizedTextSchema),
    icon: z.string().trim().min(1).optional(),
  }),
]);
export type ServiceRequirement = z.infer<typeof ServiceRequirementSchema>;

export const ServiceFaqSchema = z.object({
  question: LocalizedTextSchema,
  answer: LocalizedTextSchema,
});
export type ServiceFaq = z.infer<typeof ServiceFaqSchema>;

export const ServiceQuickStatSchema = z.object({
  label: LocalizedTextSchema,
  value: LocalizedTextSchema,
  icon: z.string().trim().min(1).optional(),
});
export type ServiceQuickStat = z.infer<typeof ServiceQuickStatSchema>;

export const ServiceSchema = z
  .object({
    id: z.string().trim().min(1).optional(),
    slug: SlugSchema.optional(),
    categoryId: SlugSchema,
    title: BilingualTextSchema,
    description: BilingualTextSchema,
    fullTitle: BilingualTextSchema.optional(),
    office: LocalizedTextSchema,
    officeLocation: LocalizedTextSchema.optional(),
    officeHours: LocalizedTextSchema.optional(),
    fee: LocalizedTextSchema.optional(),
    processingTime: LocalizedTextSchema.optional(),
    externalUrl: NoHtmlHttpUrlSchema.optional(),
    isOnline: z.boolean().optional(),
    isPartial: z.boolean(),
    steps: z.array(ServiceStepSchema).optional(),
    requirements: z.array(ServiceRequirementSchema).optional(),
    faqs: z.array(ServiceFaqSchema).optional(),
    relatedSlugs: z.array(SlugSchema).optional(),
    quickStats: z.array(ServiceQuickStatSchema).optional(),
    keywords: z.array(z.string().trim().min(1)).optional(),
    provenance: ProvenanceSchema,
  })
  .superRefine((value, ctx) => {
    if (!value.slug && !value.externalUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slug"],
        message: "Provide either an internal slug or an externalUrl",
      });
    }
  });
export type Service = z.infer<typeof ServiceSchema>;

export const FinanceSchema = z.object({
  fiscalYear: z.number().int(),
  receipts: z.object({
    local: z.number().nonnegative(),
    external: z.number().nonnegative(),
    total: z.number().nonnegative(),
  }),
  expenditure: z.number().nonnegative(),
  netOperating: z.number(),
  provenance: ProvenanceSchema,
});
export type Finance = z.infer<typeof FinanceSchema>;

export const DpwhProjectSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  location: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1),
  contractor: z.string().trim().min(1).optional(),
  cost: z.number().nonnegative(),
  status: z
    .union([z.number().int().nonnegative(), z.string().trim().min(1)])
    .optional(),
  statusLabel: z.string().trim().min(1).optional(),
  date: z.string().nullable().optional(),
  year: z.number().int().optional(),
});
export type DpwhProject = z.infer<typeof DpwhProjectSchema>;

export const DpwhSummarySchema = z
  .object({
    totalProjects: z.number().int().nonnegative(),
    totalCost: z.number().nonnegative(),
    completedProjects: z.number().int().nonnegative().optional(),
    ongoingProjects: z.number().int().nonnegative().optional(),
    forProcurementProjects: z.number().int().nonnegative().optional(),
    implementingAgency: z.string().trim().min(1).optional(),
    completed: z.number().int().nonnegative().optional(),
    ongoing: z.number().int().nonnegative().optional(),
    forProcurement: z.number().int().nonnegative().optional(),
  })
  .superRefine((value, ctx) => {
    const countPairs = [
      ["completedProjects", "completed"],
      ["ongoingProjects", "ongoing"],
      ["forProcurementProjects", "forProcurement"],
    ] as const;
    for (const [longKey, shortKey] of countPairs) {
      if (value[longKey] === undefined && value[shortKey] === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [longKey],
          message: `Provide ${longKey} or ${shortKey}`,
        });
      }
    }
  });
export type DpwhSummary = z.infer<typeof DpwhSummarySchema>;

export const DpwhDatasetSchema = z.object({
  summary: DpwhSummarySchema,
  projects: z.array(DpwhProjectSchema),
  provenance: ProvenanceSchema,
});
export type DpwhDataset = z.infer<typeof DpwhDatasetSchema>;

const StatBarangaySchema = z.object({
  name: z.string().trim().min(1),
  population: z.number().int().nonnegative(),
});

const PopulationTrendPointSchema = z.object({
  year: z.number().int(),
  population: z.number().int().nonnegative(),
});

const PovertyEstimateSchema = z.object({
  year: z.number().int(),
  rate: z.number().min(0).max(100),
  source: z.string().trim().min(1).optional(),
});

const CmciPillarSchema = z.object({
  id: SlugSchema,
  name: LocalizedTextSchema,
  scores: z.array(z.number().nullable()),
  ranks: z.array(z.number().nullable()).optional(),
  rank2024: z.number().int().nullable().optional(),
  icon: z.string().trim().min(1).optional(),
});

const CmciSchema = z.object({
  years: z.array(z.number().int()),
  overall: z
    .object({
      ranks: z.array(z.number().nullable()),
      scores: z.array(z.number().nullable()),
    })
    .optional(),
  pillars: z.array(CmciPillarSchema),
  note: z.string().trim().min(1).optional(),
});

const EconomySchema = z.object({
  agriculturalLandKm2: z.number().nonnegative().optional(),
  riceProductionMt: z.number().nonnegative().optional(),
  fishCatchMt: z.number().nonnegative().optional(),
});

export const StatisticsSchema = z.object({
  population: z.number().int().nonnegative(),
  populationCensusYear: z.number().int().optional(),
  areaKm2: z.number().nonnegative().optional(),
  incomeClass: z.string().trim().min(1).optional(),
  barangays: z.array(StatBarangaySchema).optional(),
  populationTrend: z.array(PopulationTrendPointSchema).optional(),
  poverty: z.array(PovertyEstimateSchema).optional(),
  cmci: CmciSchema.optional(),
  economy: EconomySchema.optional(),
  provenance: ProvenanceSchema,
});
export type Statistics = z.infer<typeof StatisticsSchema>;

export const LegislativeKindSchema = z.enum(["ordinance", "resolution"]);
export type LegislativeKind = z.infer<typeof LegislativeKindSchema>;

export const LegislativeSchema = z.object({
  id: z.string().trim().min(1).optional(),
  slug: SlugSchema.optional(),
  kind: LegislativeKindSchema,
  number: z.string().trim().min(1),
  title: LocalizedTextSchema,
  subject: LocalizedTextSchema,
  year: z.number().int(),
  status: z.string().trim().min(1),
  statusNote: z.string().trim().min(1).optional(),
  provenance: ProvenanceSchema,
});
export type Legislative = z.infer<typeof LegislativeSchema>;

export const NewsSchema = z
  .object({
    id: z.string().trim().min(1).optional(),
    slug: SlugSchema.optional(),
    title: BilingualTextSchema,
    summary: BilingualTextSchema.optional(),
    description: BilingualTextSchema.optional(),
    category: LocalizedTextSchema.optional(),
    date: IsoDateSchema.optional(),
    publishedAt: IsoDateSchema.optional(),
    body: BilingualTextSchema.optional(),
    externalUrl: NoHtmlHttpUrlSchema.optional(),
    provenance: ProvenanceSchema,
  })
  .superRefine((value, ctx) => {
    if (!value.summary && !value.description) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["summary"],
        message: "Provide a summary or description",
      });
    }
  });
export type News = z.infer<typeof NewsSchema>;

export const OfficialSchema = z
  .object({
    name: z.string().trim().min(1),
    position: LocalizedTextSchema.optional(),
    role: LocalizedTextSchema.optional(),
    title: LocalizedTextSchema.optional(),
    branch: z.enum(["executive", "legislative"]).optional(),
    committee: LocalizedTextSchema.optional(),
    email: z.string().email().optional(),
    phone: z.string().trim().min(1).optional(),
    hours: z.string().trim().min(1).optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.position && !value.role && !value.title) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["position"],
        message: "An official needs a position, role, or title",
      });
    }
  });
export type Official = z.infer<typeof OfficialSchema>;

export const BarangaySchema = z.object({
  name: z.string().trim().min(1),
  captain: z.string().trim().min(1).optional(),
  phone: z.string().trim().min(1).optional(),
});
export type Barangay = z.infer<typeof BarangaySchema>;

export const GovernmentOfficeSchema = z.object({
  name: LocalizedTextSchema,
  description: LocalizedTextSchema.optional(),
  location: LocalizedTextSchema.optional(),
  hours: LocalizedTextSchema.optional(),
  phone: z.string().trim().min(1).optional(),
  email: z.string().email().optional(),
  serviceSlugs: z.array(SlugSchema).optional(),
});
export type GovernmentOffice = z.infer<typeof GovernmentOfficeSchema>;

export const GovernmentSchema = z.object({
  officials: z.array(OfficialSchema),
  barangays: z.array(BarangaySchema),
  offices: z.array(GovernmentOfficeSchema).optional(),
  provenance: ProvenanceSchema,
});
export type Government = z.infer<typeof GovernmentSchema>;

export const HistoryTimelineEntrySchema = z.object({
  year: z.number().int(),
  title: BilingualTextSchema,
  description: BilingualTextSchema,
  provenance: ProvenanceSchema.optional(),
});
export type HistoryTimelineEntry = z.infer<typeof HistoryTimelineEntrySchema>;

export const OriginCardSchema = z.object({
  title: BilingualTextSchema,
  body: BilingualTextSchema,
  eyebrow: BilingualTextSchema.optional(),
  stamp: LocalizedTextSchema.optional(),
  provenance: ProvenanceSchema,
});
export type OriginCard = z.infer<typeof OriginCardSchema>;

export const HistorySchema = z.object({
  timeline: z.array(HistoryTimelineEntrySchema),
  originCard: OriginCardSchema,
  provenance: ProvenanceSchema.optional(),
});
export type History = z.infer<typeof HistorySchema>;
