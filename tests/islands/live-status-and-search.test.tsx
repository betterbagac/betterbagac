// @vitest-environment jsdom

import { LiveStatusBar } from "@core/islands/LiveStatusBar";
import { SearchModal } from "@core/islands/SearchModal";
import type { SearchEntry } from "@core/lib/search";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver =
      ResizeObserverStub as unknown as typeof ResizeObserver;
  }
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const searchEntries: SearchEntry[] = [
  {
    slug: "birth-certificate",
    categoryId: "certificates",
    isOnline: false,
    isPartial: false,
    hrefEn: "/service-details/birth-certificate",
    hrefFil: "/fil/service-details/birth-certificate",
    titleEn: "Birth Certificate",
    titleFil: "Sertipiko ng Kapanganakan",
    descEn: "Get a certified copy of a birth certificate.",
    descFil: "Kumuha ng sertipikadong kopya ng sertipiko ng kapanganakan.",
    office: "Local Civil Registrar",
    keywords: ["psa", "birth", "sertipiko", "kapanganakan"],
    categoryNameEn: "Certificates & Vital Records",
    categoryNameFil: "Mga Sertipiko at Vital Records",
  },
  {
    slug: "online-rpt-billing",
    categoryId: "tax-payments",
    isOnline: true,
    isPartial: false,
    externalUrl:
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    hrefEn: "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    hrefFil: "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    titleEn: "Real Property Tax Billing",
    titleFil: "Buwis sa Ari-arian (Amilyar)",
    descEn: "Pay real property tax online.",
    descFil: "Magbayad ng amilyar online.",
    office: "Municipal Treasurer",
    keywords: ["rpt", "amilyar", "filipizen"],
    categoryNameEn: "Tax & Payments",
    categoryNameFil: "Buwis at Pagbabayad",
  },
];

const categories = [
  { id: "certificates", name: "Certificates & Vital Records" },
  { id: "tax-payments", name: "Tax & Payments" },
];

function mockLiveFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("open-meteo")) {
      return {
        ok: true,
        json: async () => ({
          current: {
            time: "2026-12-27T09:30",
            temperature_2m: 31.4,
            relative_humidity_2m: 70,
            wind_speed_10m: 9,
            weather_code: 1,
          },
        }),
      } as Response;
    }
    if (url.includes("frankfurter")) {
      return {
        ok: true,
        json: async () => ({
          base: "USD",
          date: "2026-12-27",
          rates: { PHP: 58.25 },
        }),
      } as Response;
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("LiveStatusBar", () => {
  it("shows explicit Unavailable and a working Retry when fetch rejects, never stale fallback values", async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockRejectedValue(new Error("Network request failed"));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <LiveStatusBar
        lang="en"
        latitude={14.5951}
        longitude={120.3918}
        locationLabel="Bagac, Bataan"
        quoteCurrency="PHP"
      />,
    );

    expect(screen.getByText(/Fetching/i)).toBeTruthy();
    expect(await screen.findByText("Unavailable")).toBeTruthy();

    const bodyText = document.body.textContent ?? "";
    expect(bodyText).not.toContain("29°C");
    expect(bodyText).not.toContain("₱64");
    expect(bodyText).not.toContain("64.00");

    const retry = screen.getByRole("button", { name: /Retry/i });
    const callsBeforeRetry = fetchMock.mock.calls.length;
    await user.click(retry);
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    });
  });

  it("shows explicit Unavailable when Open-Meteo or Frankfurter returns HTTP 500", async () => {
    const fetchMock = vi.fn(async () => {
      return {
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: async () => ({}),
      } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <LiveStatusBar
        lang="en"
        latitude={14.5951}
        longitude={120.3918}
        locationLabel="Bagac, Bataan"
      />,
    );

    expect(await screen.findByText("Unavailable")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Retry/i })).toBeTruthy();
    const bodyText = document.body.textContent ?? "";
    expect(bodyText).not.toContain("29°C");
    expect(bodyText).not.toContain("₱64");
  });

  it("renders formatted temperature, condition, rate, and observed/published timestamps for valid API JSON", async () => {
    const fetchMock = mockLiveFetch();

    render(
      <LiveStatusBar
        lang="en"
        latitude={14.5951}
        longitude={120.3918}
        locationLabel="Bagac, Bataan"
        quoteCurrency="PHP"
      />,
    );

    expect(await screen.findByText("31°C")).toBeTruthy();
    expect(screen.getByText("Mainly clear")).toBeTruthy();
    const bodyText = document.body.textContent ?? "";
    expect(bodyText).toMatch(/58\.25/);
    expect(bodyText).toMatch(/2026-12-27/);
    expect(bodyText).toMatch(/Observed/i);
    expect(bodyText).toMatch(/Updated|Fetched/i);
    expect(bodyText).not.toContain("29°C");
    expect(bodyText).not.toContain("₱64");
    expect(fetchMock).toHaveBeenCalled();
  });
});

describe("SearchModal", () => {
  it("opens from the trigger, searches Filipino amilyar, and renders the external Filipizen link safely", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <SearchModal lang="en" entries={searchEntries} categories={categories} />,
    );

    await user.click(screen.getByRole("button", { name: /Search/i }));
    expect(screen.getByRole("dialog")).toBeTruthy();

    const input = screen.getByRole("textbox");
    await user.type(input, "amilyar");

    const link = await screen.findByRole("link", {
      name: /Real Property Tax Billing/i,
    });
    expect(link.getAttribute("href")).toBe(
      "https://www.filipizen.com/partners/bataan_bagac/rptis/billing",
    );
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(container.ownerDocument.body.textContent).toContain("Filipizen");
    expect(link.textContent).toContain("Filipizen");
    expect(
      screen.queryByRole("link", { name: /Birth Certificate/i }),
    ).toBeNull();
  });

  it("opens with the / shortcut and supports category filter chips", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal lang="en" entries={searchEntries} categories={categories} />,
    );

    await user.keyboard("/");
    expect(await screen.findByRole("dialog")).toBeTruthy();

    await user.click(
      screen.getByRole("button", { name: "Certificates & Vital Records" }),
    );
    expect(
      screen.getByRole("link", { name: /Birth Certificate/i }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: /Real Property Tax Billing/i }),
    ).toBeNull();
  });

  it("returns the localized Filipino service route for sertipiko when lang is fil", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="fil"
        entries={searchEntries}
        categories={categories}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Maghanap/i }));
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByRole("textbox");
    await user.type(input, "sertipiko");

    const link = await screen.findByRole("link", {
      name: /Sertipiko ng Kapanganakan/i,
    });
    expect(link.getAttribute("href")).toBe(
      "/fil/service-details/birth-certificate",
    );
    expect(link.getAttribute("target")).not.toBe("_blank");
  });
});
