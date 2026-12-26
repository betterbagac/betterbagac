import {
  type MunicipalityConfig,
  MunicipalityConfigSchema,
} from "@core/schemas/municipality";

export const municipality = {
  name: "Bagac",
  province: "Bataan",
  officialName: "Municipality of Bagac",
  lguName: "LGU Bagac",
} as const;

export const repo = {
  owner: "betterbagac",
  name: "betterbagac",
  branch: "main",
} as const;

export const license = {
  code: "MIT",
  content: "CC0 1.0",
} as const;

export const project = {
  name: "BetterBagac",
  displayName: "Better Bagac",
  domain: "betterbagac.org",
  url: "https://betterbagac.org",
  repo,
  volunteerEmail: "volunteer@betterbagac.org",
  license,
  version: "1.1.12",
} as const;

const fullName = `${project.name}.org`;

const streetAddress = `Governor J.J. Linao Road, ${municipality.name}, ${municipality.province} 2107`;

const filipizenBase = "https://www.filipizen.com/partners/bataan_bagac";

export const siteConfig = MunicipalityConfigSchema.parse({
  ...project,
  author: "BetterBagac Volunteers",

  project,
  municipality,
  municipalityName: municipality.name,
  province: municipality.province,
  lguName: municipality.lguName,

  fullName,

  title: `${fullName} | Independent Bagac Community Portal`,
  titleTemplate: `%s | ${fullName}`,
  description: `${fullName} is an independent, volunteer-run portal that compiles the services, budgets, statistics, and public records of the ${municipality.officialName}, ${municipality.province}. It is not an official government website.`,
  tagline: `An independent, volunteer-run guide to the services, programs, and public funds of the ${municipality.officialName} — built by residents of ${municipality.name}, for residents.`,
  keywords: [
    project.name,
    `${municipality.name} ${municipality.province}`,
    municipality.lguName,
    "municipal services",
  ],
  popularSearches: [
    "birth certificate",
    "business permit",
    "cedula",
    "real property tax",
    "senior citizen id",
    "pwd id",
    "barangay clearance",
    "building permit",
    "marriage certificate",
    "death certificate",
    "tricycle franchise",
    "property declaration",
    "online payment",
    "mswdo",
    "slaughterhouse",
  ],

  themeColor: "#9A3D24",

  assets: {
    logo: "/assets/images/logo/betterbagac-logo-long.svg",
    logoWhite: "/assets/images/logo/betterbagac-logo-long-white.svg",
    mark: "/assets/images/logo/betterbagac-mark.svg",
    markWhite: "/assets/images/logo/betterbagac-mark-white.svg",
    favicon: "/assets/images/logo/favicon.svg",
    openGraph: "/assets/images/banners/opengraph.png",
  },

  chartPalette: [
    "#9A3D24",
    "#2B1D14",
    "#1F5E48",
    "#B08D4F",
    "#3D5A6C",
    "#C26D3A",
    "#5E4B3C",
    "#7A8C6E",
  ],

  contact: {
    email: "ronmichaelalexisdelrosario@gmail.com",
    mobile: "09608848515",
    mobileDisplay: "0960 884 8515",
    phone: "0476120424",
    phoneDisplay: "(047) 612-0424",
    hours: "Mon-Fri: 8:00 AM - 5:00 PM",
    hoursShort: "Mon-Fri 8AM - 5PM",
    officeDays: "Monday - Friday",
    officeOpen: "8:00 AM - 5:00 PM",
    lunchBreak: "12:00 PM - 1:00 PM",
    address: streetAddress,
    hallAddress: `Municipal Hall, ${streetAddress}`,
  },

  geo: {
    latitude: 14.5951,
    longitude: 120.3918,
    label: `${municipality.name}, ${municipality.province}`,
    mapBbox: [120.3718, 14.5801, 120.4118, 14.6101],
  },

  hotlines: {
    emergency: "911",
    redCross: "143",
  },

  links: {
    publicRecord: "https://transparency.betterbagac.org/",
    transparency: "https://transparency.betterbagac.org/",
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
    filipizen: {
      businessBilling: `${filipizenBase}/bpls/billing`,
      newBusiness: `${filipizenBase}/bpls/newbusiness`,
      renewBusiness: `${filipizenBase}/bpls/renewbusiness`,
      realPropertyTax: `${filipizenBase}/rptis/billing`,
      paymentOrder: `${filipizenBase}/po/billing`,
    },
  },

  costToPeople: "₱0",
});

export type SiteConfig = MunicipalityConfig;
