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

const memoryStorage = (() => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) =>
      store.has(key) ? (store.get(key) ?? null) : null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
})();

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
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: memoryStorage,
  });
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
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
    feeEn: "₱150",
    feeFil: "₱150",
    processingTimeEn: "Same day",
    processingTimeFil: "Parehong araw",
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
    feeEn: "Based on assessed value",
    processingTimeEn: "Same day",
    processingTimeFil: "Parehong araw",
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
    expect(bodyText).not.toContain("2026-12-27T09:30");
    expect(bodyText).toContain("2026-12-27 09:30");
    expect(fetchMock).toHaveBeenCalled();
  });

  it("renders the Filipino weather condition label when lang is fil", async () => {
    mockLiveFetch();

    render(
      <LiveStatusBar
        lang="fil"
        latitude={14.5951}
        longitude={120.3918}
        locationLabel="Bagac, Bataan"
        quoteCurrency="PHP"
      />,
    );

    expect(await screen.findByText("31°C")).toBeTruthy();
    expect(screen.getByText("Halos maaliwalas")).toBeTruthy();
    expect(screen.queryByText("Mainly clear")).toBeNull();
  });

  it("renders the live feed alongside inline Unavailable and Retry when one API fails", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("open-meteo")) {
        return {
          ok: true,
          json: async () => ({
            current: {
              time: "2026-12-27T09:30",
              temperature_2m: 31.4,
              weather_code: 1,
            },
          }),
        } as Response;
      }
      if (url.includes("frankfurter")) {
        return {
          ok: false,
          status: 500,
          json: async () => ({}),
        } as Response;
      }
      throw new Error(`Unexpected fetch URL: ${url}`);
    });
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

    expect(await screen.findByText("31°C")).toBeTruthy();
    expect(screen.getByText("Mainly clear")).toBeTruthy();
    expect(screen.getByText("Unavailable")).toBeTruthy();
    const retry = screen.getByRole("button", { name: /Retry/i });
    expect(retry.className).toContain("min-h-[36px]");
    expect(document.body.textContent).not.toContain("per USD");
    expect(document.body.textContent).not.toContain("₱64");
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

    const input = screen.getByRole("combobox", {
      name: /Search services/i,
    });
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

  it("renders the hero variant inline with combobox/listbox semantics, clean focus behavior, category filtering, clear-to-close, and result ranking", async () => {
    const user = userEvent.setup();
    const partialEntry: SearchEntry = {
      slug: "partial-certificate-stub",
      categoryId: "certificates",
      isOnline: false,
      isPartial: true,
      hrefEn: "/service-details/partial-certificate-stub",
      hrefFil: "/fil/service-details/partial-certificate-stub",
      titleEn: "Partial Certificate Stub",
      titleFil: "Bahagyang Sertipiko",
      descEn: "A partial certificate service record.",
      descFil: "Bahagyang tala ng serbisyo ng sertipiko.",
      office: "Local Civil Registrar",
      keywords: ["certificate", "sertipiko", "stub"],
      categoryNameEn: "Certificates & Vital Records",
      categoryNameFil: "Mga Sertipiko at Vital Records",
    };
    const heroEntries = [partialEntry, ...searchEntries];

    render(
      <SearchModal
        lang="en"
        entries={heroEntries}
        categories={categories}
        triggerVariant="hero"
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("listbox")).toBeNull();
    const input = screen.getByRole("combobox", {
      name: /Search services/i,
    });
    expect(input.getAttribute("aria-expanded")).toBe("false");

    // Bare empty focus does not open the dropdown.
    await user.click(input);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input.getAttribute("aria-expanded")).toBe("false");

    // Typing opens the listbox and wires the WAI-ARIA combobox option ids.
    await user.type(input, "certificate");
    expect(screen.queryByRole("dialog")).toBeNull();
    const listbox = await screen.findByRole("listbox");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    const options = within(listbox).getAllByRole("option");
    expect(options.length).toBeGreaterThan(0);
    expect(options[0]?.id).toBeTruthy();
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id);
    expect(options[0]?.getAttribute("aria-selected")).toBe("true");

    const resultTitles = screen
      .getAllByRole("link")
      .map((link) => link.textContent ?? "");
    const birthIndex = resultTitles.findIndex((text) =>
      /Birth Certificate/.test(text),
    );
    const partialIndex = resultTitles.findIndex((text) =>
      /Partial Certificate Stub/.test(text),
    );
    expect(birthIndex).toBeGreaterThanOrEqual(0);
    expect(partialIndex).toBeGreaterThan(birthIndex);

    // Clear resets the query and closes the dropdown without reopening on focus.
    const clearButton = screen.getByRole("button", {
      name: /Clear search/i,
    });
    await user.click(clearButton);
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: /Clear search/i })).toBeNull();
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(input.getAttribute("aria-expanded")).toBe("false");

    // ArrowDown explicitly opens the dropdown even with an empty query.
    await user.keyboard("{ArrowDown}");
    const arrowListbox = await screen.findByRole("listbox");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(arrowListbox.id);
    expect(input.getAttribute("aria-activedescendant")).toBeTruthy();

    // Escape closes it; choosing a category opens filtered results again.
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    const categorySelect = screen.getByRole("combobox", {
      name: /Filter by category/i,
    });
    await user.selectOptions(categorySelect, "tax-payments");
    const filteredListbox = await screen.findByRole("listbox");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(
      await within(filteredListbox).findByRole("link", {
        name: /Real Property Tax Billing/i,
      }),
    ).toBeTruthy();
    expect(
      within(filteredListbox).queryByRole("link", {
        name: /Birth Certificate/i,
      }),
    ).toBeNull();
  });

  it("shows popular and recent searches in the modal empty state and clears recent history", async () => {
    window.localStorage.setItem(
      "portal-recent-searches",
      JSON.stringify(["cedula", "birth certificate", "permit", "extra"]),
    );
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="en"
        entries={searchEntries}
        categories={categories}
        popularSearches={[
          "birth certificate",
          "business permit",
          "cedula",
          "real property tax",
          "senior citizen id",
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Search/i }));
    const dialog = await screen.findByRole("dialog");

    const recentRegion = within(dialog).getByRole("region", {
      name: "Recent searches",
    });
    const popularRegion = within(dialog).getByRole("region", {
      name: "Popular searches",
    });
    expect(
      within(recentRegion).getByRole("button", { name: "cedula" }),
    ).toBeTruthy();
    expect(
      within(recentRegion).getByRole("button", { name: "birth certificate" }),
    ).toBeTruthy();
    expect(
      within(recentRegion).getByRole("button", { name: "permit" }),
    ).toBeTruthy();
    expect(within(recentRegion).queryByText("extra")).toBeNull();
    expect(within(popularRegion).getByText("real property tax")).toBeTruthy();
    expect(within(popularRegion).queryByText("senior citizen id")).toBeNull();

    await user.click(within(dialog).getByRole("button", { name: "Clear" }));
    expect(within(dialog).queryByText("Recent searches")).toBeNull();
    expect(window.localStorage.getItem("portal-recent-searches")).toBe("[]");
  });

  it("populates the input and renders results when clicking a popular search", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="en"
        entries={searchEntries}
        categories={categories}
        popularSearches={["birth certificate", "real property tax"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Search/i }));
    const dialog = await screen.findByRole("dialog");
    await user.click(
      within(dialog).getByRole("button", { name: "birth certificate" }),
    );

    const input = within(dialog).getByRole("combobox", {
      name: /Search services/i,
    }) as HTMLInputElement;
    expect(input.value).toBe("birth certificate");
    expect(
      await within(dialog).findByRole("link", { name: /Birth Certificate/i }),
    ).toBeTruthy();
  });

  it("highlights matched terms and renders fast badge, fee, and processing time metadata", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal lang="en" entries={searchEntries} categories={categories} />,
    );

    await user.click(screen.getByRole("button", { name: /Search/i }));
    const dialog = await screen.findByRole("dialog");
    await user.type(
      within(dialog).getByRole("combobox", { name: /Search services/i }),
      "birth",
    );

    const link = await within(dialog).findByRole("link", {
      name: /Birth Certificate/i,
    });
    const mark = within(link).getByText("Birth");
    expect(mark.tagName).toBe("MARK");
    expect(within(link).getByText("Fast")).toBeTruthy();
    expect(within(link).getByText("₱150")).toBeTruthy();
    expect(within(link).getByText("Same day")).toBeTruthy();
    expect(within(link).getByText("Local Civil Registrar")).toBeTruthy();
    expect(within(link).getByText("Certificates & Vital Records")).toBeTruthy();
  });

  it("matches fuzzy typo queries and offers Did you mean? suggestions when empty", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="en"
        entries={searchEntries}
        categories={categories}
        popularSearches={["senior citizen id", "birth certificate"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Search/i }));
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByRole("combobox", {
      name: /Search services/i,
    });
    await user.type(input, "certifcate");
    expect(
      await within(dialog).findByRole("link", {
        name: /Birth Certificate/i,
      }),
    ).toBeTruthy();

    await user.clear(input);
    await user.type(input, "senor");
    expect(await within(dialog).findByText("Did you mean?")).toBeTruthy();
    const suggestion = within(dialog).getByRole("button", {
      name: "senior citizen id",
    });
    await user.click(suggestion);
    expect((input as HTMLInputElement).value).toBe("senior citizen id");
  });

  it("opens the full-screen search modal from the hero trigger on mobile", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        matches: query === "(max-width: 639px)",
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="en"
        entries={searchEntries}
        categories={categories}
        triggerVariant="hero"
        popularSearches={["birth certificate"]}
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    await user.click(
      screen.getByRole("combobox", { name: /Search services/i }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(dialog.className).toContain("h-[100dvh]");
    expect(
      within(dialog).getByRole("button", { name: /Close search/i }),
    ).toBeTruthy();
    expect(within(dialog).getByText("Popular searches")).toBeTruthy();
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
    const input = within(dialog).getByRole("combobox", {
      name: /Maghanap ng serbisyo/i,
    });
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
