import type { Lang } from "@core/i18n/chrome";
import type {
  LocalizedText,
  Provenance,
  Service,
  ServiceFaq,
  ServiceQuickStat,
  ServiceRequirement,
  ServiceStep,
} from "@core/schemas";

export interface LocalizedServiceStep {
  title: string;
  description?: string;
  isFinal?: boolean;
}

export interface LocalizedServiceRequirement {
  title?: string;
  items: string[];
  icon?: string;
}

export interface LocalizedServiceFaq {
  question: string;
  answer: string;
}

export interface LocalizedServiceQuickStat {
  label: string;
  value: string;
  icon?: string;
}

export interface ResolvedLocalizedService {
  id?: string;
  slug: string;
  categoryId: string;
  title: string;
  description: string;
  fullTitle?: string;
  office: string;
  officeLocation?: string;
  officeHours?: string;
  fee?: string;
  processingTime?: string;
  externalUrl?: string;
  isOnline: boolean;
  isPartial: boolean;
  steps: LocalizedServiceStep[];
  requirements: LocalizedServiceRequirement[];
  faqs: LocalizedServiceFaq[];
  quickStats: LocalizedServiceQuickStat[];
  relatedSlugs: string[];
  keywords: string[];
  provenance: Provenance;
  isTranslationMissing: boolean;
}

function hasText(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function resolveLocalizedText(
  value: LocalizedText | undefined,
  lang: Lang,
): string {
  if (value === undefined) return "";
  if (typeof value === "string") return value;
  if (lang === "fil" && hasText(value.fil)) return value.fil;
  return value.en;
}

function resolveStep(step: ServiceStep, lang: Lang): LocalizedServiceStep {
  if (typeof step === "string") return { title: step };
  if ("title" in step) {
    return {
      title: resolveLocalizedText(step.title, lang),
      ...(step.description !== undefined
        ? { description: resolveLocalizedText(step.description, lang) }
        : {}),
      ...(step.isFinal !== undefined ? { isFinal: step.isFinal } : {}),
    };
  }
  return { title: resolveLocalizedText(step, lang) };
}

function resolveRequirement(
  requirement: ServiceRequirement,
  lang: Lang,
): LocalizedServiceRequirement {
  if (typeof requirement === "string" || !("items" in requirement)) {
    return {
      items: [resolveLocalizedText(requirement as LocalizedText, lang)],
    };
  }
  return {
    ...(requirement.title !== undefined
      ? { title: resolveLocalizedText(requirement.title, lang) }
      : {}),
    items: requirement.items.map((item) => resolveLocalizedText(item, lang)),
    ...(requirement.icon !== undefined ? { icon: requirement.icon } : {}),
  };
}

function resolveFaq(faq: ServiceFaq, lang: Lang): LocalizedServiceFaq {
  return {
    question: resolveLocalizedText(faq.question, lang),
    answer: resolveLocalizedText(faq.answer, lang),
  };
}

function resolveQuickStat(
  stat: ServiceQuickStat,
  lang: Lang,
): LocalizedServiceQuickStat {
  return {
    label: resolveLocalizedText(stat.label, lang),
    value: resolveLocalizedText(stat.value, lang),
    ...(stat.icon !== undefined ? { icon: stat.icon } : {}),
  };
}

export function resolveLocalizedService(
  service: Service,
  lang: Lang,
): ResolvedLocalizedService {
  const isTranslationMissing =
    lang === "fil" &&
    (!hasText(service.title.fil) || !hasText(service.description.fil));

  return {
    ...(service.id !== undefined ? { id: service.id } : {}),
    slug: service.slug ?? service.id ?? "",
    categoryId: service.categoryId,
    title: resolveLocalizedText(service.title, lang),
    description: resolveLocalizedText(service.description, lang),
    ...(service.fullTitle !== undefined
      ? { fullTitle: resolveLocalizedText(service.fullTitle, lang) }
      : {}),
    office: resolveLocalizedText(service.office, lang),
    ...(service.officeLocation !== undefined
      ? { officeLocation: resolveLocalizedText(service.officeLocation, lang) }
      : {}),
    ...(service.officeHours !== undefined
      ? { officeHours: resolveLocalizedText(service.officeHours, lang) }
      : {}),
    ...(service.fee !== undefined
      ? { fee: resolveLocalizedText(service.fee, lang) }
      : {}),
    ...(service.processingTime !== undefined
      ? {
          processingTime: resolveLocalizedText(service.processingTime, lang),
        }
      : {}),
    ...(service.externalUrl !== undefined
      ? { externalUrl: service.externalUrl }
      : {}),
    isOnline: service.isOnline === true,
    isPartial: service.isPartial,
    steps: (service.steps ?? []).map((step) => resolveStep(step, lang)),
    requirements: (service.requirements ?? []).map((requirement) =>
      resolveRequirement(requirement, lang),
    ),
    faqs: (service.faqs ?? []).map((faq) => resolveFaq(faq, lang)),
    quickStats: (service.quickStats ?? []).map((stat) =>
      resolveQuickStat(stat, lang),
    ),
    relatedSlugs: [...(service.relatedSlugs ?? [])],
    keywords: [...(service.keywords ?? [])],
    provenance: service.provenance,
    isTranslationMissing,
  };
}

export function getInternalServices(services: Service[]): Service[] {
  return services.filter((service) => !service.externalUrl);
}
