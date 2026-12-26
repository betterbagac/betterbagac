import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { localizePath } from "@core/i18n/routes";
import {
  getInternalServices,
  resolveLocalizedService,
} from "@core/lib/services";
import { ServiceSchema } from "@core/schemas";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

const SERVICES_DIR = "src/site/content/services";

const EXTERNAL_FILIPIZEN_SLUGS = [
  "online-business-billing",
  "online-business-renewal",
  "online-new-business",
  "online-payment-order",
  "online-rpt-billing",
] as const;

function loadMigratedServices() {
  const files = readdirSync(SERVICES_DIR)
    .filter((entry) => /\.ya?ml$/i.test(entry))
    .sort();

  return files.map((file) => {
    const raw = readFileSync(join(SERVICES_DIR, file), "utf8");
    return ServiceSchema.parse(yaml.load(raw));
  });
}

describe("migrated services localization fallback", () => {
  const services = loadMigratedServices();

  it("loads all 80 migrated services (75 internal + 5 external Filipizen)", () => {
    expect(services).toHaveLength(80);
    const external = services.filter((service) => Boolean(service.externalUrl));
    expect(external).toHaveLength(5);
    expect(external.map((service) => service.slug).sort()).toEqual(
      [...EXTERNAL_FILIPIZEN_SLUGS].sort(),
    );
  });

  it("getInternalServices returns strictly the 75 internal services and excludes all 5 externalUrl Filipizen entries", () => {
    const internal = getInternalServices(services);

    expect(internal).toHaveLength(75);
    expect(internal.every((service) => service.externalUrl === undefined)).toBe(
      true,
    );

    const internalSlugs = new Set(internal.map((service) => service.slug));
    for (const slug of EXTERNAL_FILIPIZEN_SLUGS) {
      expect(internalSlugs.has(slug)).toBe(false);
    }
    expect(internalSlugs.size).toBe(75);
  });

  it("resolveLocalizedService(service, 'fil') never returns undefined title or description for any of the 80 services", () => {
    for (const service of services) {
      const resolved = resolveLocalizedService(service, "fil");

      expect(
        typeof resolved.title,
        `${service.slug} title must be a string`,
      ).toBe("string");
      expect(
        resolved.title.trim().length,
        `${service.slug} title must not be empty`,
      ).toBeGreaterThan(0);

      expect(
        typeof resolved.description,
        `${service.slug} description must be a string`,
      ).toBe("string");
      expect(
        resolved.description.trim().length,
        `${service.slug} description must not be empty`,
      ).toBeGreaterThan(0);

      const expectedTitle =
        service.title.fil && service.title.fil.trim().length > 0
          ? service.title.fil
          : service.title.en;
      const expectedDescription =
        service.description.fil && service.description.fil.trim().length > 0
          ? service.description.fil
          : service.description.en;

      expect(resolved.title, `${service.slug} title`).toBe(expectedTitle);
      expect(resolved.description, `${service.slug} description`).toBe(
        expectedDescription,
      );
    }
  });

  it("sets isTranslationMissing true whenever title.fil is absent while preserving English fallback", () => {
    for (const service of services) {
      const resolved = resolveLocalizedService(service, "fil");
      const hasTitleFil =
        typeof service.title.fil === "string" &&
        service.title.fil.trim().length > 0;
      const hasDescriptionFil =
        typeof service.description.fil === "string" &&
        service.description.fil.trim().length > 0;

      if (!hasTitleFil) {
        expect(
          resolved.isTranslationMissing,
          `${service.slug} missing title.fil`,
        ).toBe(true);
        expect(resolved.title, `${service.slug} title fallback`).toBe(
          service.title.en,
        );
      }

      if (hasTitleFil && hasDescriptionFil) {
        expect(
          resolved.isTranslationMissing,
          `${service.slug} fully translated`,
        ).toBe(false);
      }
    }

    const barangayClearance = services.find(
      (service) => service.slug === "barangay-clearance",
    );
    expect(barangayClearance).toBeDefined();
    if (!barangayClearance) return;
    const missing = resolveLocalizedService(barangayClearance, "fil");
    expect(missing.isTranslationMissing).toBe(true);
    expect(missing.title).toBe("Barangay Clearance");
    expect(missing.description).toBe(
      "Sertipiko ng paninirahan mula sa inyong barangay",
    );
  });

  it("produces clean /service-details/<slug> and /fil/service-details/<slug> paths for every internal service with zero .html suffixes", () => {
    const internal = getInternalServices(services);

    for (const service of internal) {
      const slug = service.slug;
      expect(slug, "internal service slug").toBeTruthy();
      if (!slug) continue;

      const englishPath = localizePath(`/service-details/${slug}`, "en");
      const filipinoPath = localizePath(`/service-details/${slug}`, "fil");

      expect(englishPath).toBe(`/service-details/${slug}`);
      expect(filipinoPath).toBe(`/fil/service-details/${slug}`);
      expect(englishPath).not.toMatch(/\.html?(?:[?#]|$)/i);
      expect(filipinoPath).not.toMatch(/\.html?(?:[?#]|$)/i);
    }
  });
});
