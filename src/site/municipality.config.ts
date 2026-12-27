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

const municipalHallPhoto = {
  src: "/assets/images/bagac/municipal-hall.webp",
  width: 900,
  height: 600,
  alt: {
    en: "Bagac Municipal Hall facade along Governor J.J. Linao Road",
    fil: "Harapan ng Munisipyo ng Bagac sa kahabaan ng Governor J.J. Linao Road",
  },
  caption: {
    en: "Bagac Municipal Hall",
    fil: "Munisipyo ng Bagac",
  },
  description: {
    en: "Seat of the municipal government along Governor J.J. Linao Road.",
    fil: "Tanggapan ng pamahalaang bayan sa kahabaan ng Governor J.J. Linao Road.",
  },
  credit: "Elmer Domingo",
  license: "CC BY-SA 4.0",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Bagac_Municipal_Hall.JPG",
  objectPosition: "center 40%",
} as const;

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
    barangayLookupUrl: "https://public.jmrecondo.com/v1/geo/contains",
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

  showcase: {
    hero: {
      src: "/assets/images/bagac/las-casas-bagac.webp",
      width: 1200,
      height: 798,
      alt: {
        en: "Heritage stone and timber houses along the Umagol River in Bagac, Bataan",
        fil: "Mga makasaysayang bahay na bato at kahoy sa tabi ng Ilog Umagol sa Bagac, Bataan",
      },
      caption: {
        en: "Heritage houses along Umagol River, Bagac",
        fil: "Mga makasaysayang bahay sa tabi ng Ilog Umagol, Bagac",
      },
      credit: "Makubex1985",
      license: "CC BY-SA 4.0",
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Umagol_River_in_Las_Casas_Filipinas_de_Acuzar.jpg",
      objectPosition: "center 45%",
    },
    landmarks: [
      {
        src: "/assets/images/bagac/friendship-tower.webp",
        width: 900,
        height: 1354,
        alt: {
          en: "Philippine-Japanese Friendship Tower in Bagac, Bataan",
          fil: "Tore ng Pagkakaibigang Pilipino-Hapones sa Bagac, Bataan",
        },
        caption: {
          en: "Philippine-Japanese Friendship Tower",
          fil: "Tore ng Pagkakaibigang Pilipino-Hapones",
        },
        description: {
          en: "Landmark at the Zero Kilometer starting point of the 1942 Bataan Death March.",
          fil: "Palatandaan sa Zero Kilometer na pinagsimulan ng 1942 Bataan Death March.",
        },
        credit: "Makubex1985",
        license: "CC BY-SA 4.0",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Friendship_Tower.jpg",
        objectPosition: "center 22%",
      },
      {
        src: "/assets/images/bagac/bagac-coast.webp",
        width: 900,
        height: 1200,
        alt: {
          en: "Golden sunset over the Bagac coastline facing the West Philippine Sea",
          fil: "Ginintuang paglubog ng araw sa baybayin ng Bagac na nakaharap sa West Philippine Sea",
        },
        caption: {
          en: "Bagac Coastline",
          fil: "Baybayin ng Bagac",
        },
        description: {
          en: "Western shore facing the West Philippine Sea across Bagac coastal barangays.",
          fil: "Kanlurang baybayin na nakaharap sa West Philippine Sea sa mga baybaying barangay ng Bagac.",
        },
        credit: "geLowfish",
        license: "CC BY-SA 4.0",
        sourceUrl:
          "https://commons.wikimedia.org/wiki/File:Bagac_Bataan_beach.jpg",
        objectPosition: "center 55%",
      },
      municipalHallPhoto,
    ],
    hallPhoto: municipalHallPhoto,
  },
});

export type SiteConfig = MunicipalityConfig;
