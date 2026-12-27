import { z } from "zod";

const HttpUrlSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), "Expected an HTTP(S) URL");

const HexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Expected a six-digit hex color");

export const RepoSchema = z.object({
  owner: z.string().trim().min(1),
  name: z.string().trim().min(1),
  branch: z.string().trim().min(1),
});
export type Repo = z.infer<typeof RepoSchema>;

export const LicenseSchema = z.object({
  code: z.literal("MIT"),
  content: z.literal("CC0 1.0"),
});
export type License = z.infer<typeof LicenseSchema>;

export const MunicipalityIdentitySchema = z.object({
  name: z.string().trim().min(1),
  province: z.string().trim().min(1),
  officialName: z.string().trim().min(1),
  lguName: z.string().trim().min(1),
});
export type MunicipalityIdentity = z.infer<typeof MunicipalityIdentitySchema>;

export const ProjectSchema = z.object({
  name: z.string().trim().min(1),
  displayName: z.string().trim().min(1),
  domain: z.string().trim().min(1),
  url: HttpUrlSchema,
  repo: RepoSchema,
  volunteerEmail: z.string().email(),
  license: LicenseSchema,
  version: z.string().trim().min(1),
});
export type Project = z.infer<typeof ProjectSchema>;

export const AssetsSchema = z.object({
  logo: z.string().trim().min(1),
  logoWhite: z.string().trim().min(1),
  mark: z.string().trim().min(1),
  markWhite: z.string().trim().min(1),
  favicon: z.string().trim().min(1),
  openGraph: z.string().trim().min(1),
});
export type Assets = z.infer<typeof AssetsSchema>;

export const ContactSchema = z.object({
  email: z.string().email(),
  mobile: z.string().trim().min(1),
  mobileDisplay: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  phoneDisplay: z.string().trim().min(1),
  hours: z.string().trim().min(1),
  hoursShort: z.string().trim().min(1),
  officeDays: z.string().trim().min(1),
  officeOpen: z.string().trim().min(1),
  lunchBreak: z.string().trim().min(1),
  address: z.string().trim().min(1),
  hallAddress: z.string().trim().min(1),
});
export type Contact = z.infer<typeof ContactSchema>;

export const GeoSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  label: z.string().trim().min(1),
  mapBbox: z.tuple([z.number(), z.number(), z.number(), z.number()]),
  barangayLookupUrl: HttpUrlSchema.optional(),
});
export type Geo = z.infer<typeof GeoSchema>;

export const HotlinesSchema = z.object({
  emergency: z.string().trim().min(1),
  redCross: z.string().trim().min(1),
});
export type Hotlines = z.infer<typeof HotlinesSchema>;

const FilipizenLinksSchema = z.object({
  businessBilling: HttpUrlSchema,
  newBusiness: HttpUrlSchema,
  renewBusiness: HttpUrlSchema,
  realPropertyTax: HttpUrlSchema,
  paymentOrder: HttpUrlSchema,
});

export const LinksSchema = z.object({
  publicRecord: HttpUrlSchema,
  transparency: HttpUrlSchema.optional(),
  officialPortal: HttpUrlSchema,
  facebook: HttpUrlSchema,
  transparencySeal: HttpUrlSchema,
  citizensCharter: HttpUrlSchema,
  sangguniangBayan: HttpUrlSchema,
  contactUs: HttpUrlSchema,
  industries: HttpUrlSchema,
  openData: HttpUrlSchema,
  foi: HttpUrlSchema,
  blgf: HttpUrlSchema,
  cmci: HttpUrlSchema,
  dpwh: HttpUrlSchema,
  psa: HttpUrlSchema,
  ordinances: HttpUrlSchema,
  privacyCommission: HttpUrlSchema,
  filipizen: FilipizenLinksSchema,
});
export type Links = z.infer<typeof LinksSchema>;

export const ShowcasePhotoSchema = z.object({
  src: z.string().trim().min(1),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: z.object({
    en: z.string().trim().min(1),
    fil: z.string().trim().min(1).optional(),
  }),
  caption: z.object({
    en: z.string().trim().min(1),
    fil: z.string().trim().min(1).optional(),
  }),
  description: z
    .object({
      en: z.string().trim().min(1),
      fil: z.string().trim().min(1).optional(),
    })
    .optional(),
  credit: z.string().trim().min(1),
  license: z.string().trim().min(1),
  sourceUrl: HttpUrlSchema.optional(),
  objectPosition: z.string().trim().min(1).optional(),
});
export type ShowcasePhoto = z.infer<typeof ShowcasePhotoSchema>;

export const ShowcaseSchema = z.object({
  hero: ShowcasePhotoSchema,
  heroDark: ShowcasePhotoSchema.optional(),
  landmarks: z.array(ShowcasePhotoSchema).default([]),
  hallPhoto: ShowcasePhotoSchema.optional(),
});
export type Showcase = z.infer<typeof ShowcaseSchema>;

export const MunicipalityConfigSchema = z.object({
  name: z.string().trim().min(1),
  displayName: z.string().trim().min(1),
  domain: z.string().trim().min(1),
  url: HttpUrlSchema,
  repo: RepoSchema,
  volunteerEmail: z.string().email(),
  license: LicenseSchema,
  version: z.string().trim().min(1),
  author: z.string().trim().min(1),
  project: ProjectSchema,
  municipality: MunicipalityIdentitySchema,
  municipalityName: z.string().trim().min(1),
  province: z.string().trim().min(1),
  lguName: z.string().trim().min(1),
  fullName: z.string().trim().min(1),
  title: z.string().trim().min(1),
  titleTemplate: z.string().trim().min(1),
  description: z.string().trim().min(1),
  tagline: z.string().trim().min(1),
  keywords: z.array(z.string().trim().min(1)),
  popularSearches: z.array(z.string().trim().min(1)).default([]),
  themeColor: HexColorSchema,
  assets: AssetsSchema,
  chartPalette: z.array(HexColorSchema).min(1),
  contact: ContactSchema,
  geo: GeoSchema,
  hotlines: HotlinesSchema,
  links: LinksSchema,
  costToPeople: z.string().trim().min(1),
  showcase: ShowcaseSchema.optional(),
});
export type MunicipalityConfig = z.infer<typeof MunicipalityConfigSchema>;
