// @vitest-environment jsdom

import { SearchModal } from "@core/islands/SearchModal";
import type { SearchEntry } from "@core/lib/search";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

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
});

const entries: SearchEntry[] = [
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
];

const categories = [
  { id: "certificates", name: "Certificates & Vital Records" },
];

async function openModal(
  props: Partial<ComponentProps<typeof SearchModal>> = {},
) {
  const user = userEvent.setup();
  render(
    <SearchModal
      lang="en"
      entries={entries}
      categories={categories}
      {...props}
    />,
  );
  await user.click(screen.getByRole("button", { name: /Search/i }));
  const dialog = await screen.findByRole("dialog");
  return { user, dialog };
}

describe("SearchModal combobox wiring", () => {
  it("wires combobox, aria-controls, and aria-activedescendant on the modal input", async () => {
    const { user, dialog } = await openModal();
    const input = within(dialog).getByRole("combobox", {
      name: /Search services/i,
    });

    expect(input.getAttribute("aria-controls")).toBe("search-dialog-results");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.getAttribute("aria-activedescendant")).toBeNull();

    await user.type(input, "birth");
    const listbox = await within(dialog).findByRole("listbox");
    const options = within(listbox).getAllByRole("option");

    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    expect(options.length).toBeGreaterThan(0);
    expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id);
  });
});

describe("SearchModal keyboard shortcut", () => {
  it.each([
    ["Meta+K", "{Meta>}k{/Meta}"],
    ["Control+K", "{Control>}k{/Control}"],
  ])("opens and focuses search with %s", async (_label, keys) => {
    const user = userEvent.setup();
    render(<SearchModal lang="en" entries={entries} categories={categories} />);

    expect(screen.queryByRole("dialog")).toBeNull();
    await user.keyboard(keys);
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByRole("combobox", {
      name: /Search services/i,
    });
    expect(document.activeElement).toBe(input);
  });

  it("focuses the inline hero search with Ctrl+K", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal
        lang="en"
        entries={entries}
        categories={categories}
        triggerVariant="hero"
      />,
    );

    const input = screen.getByRole("combobox", {
      name: /Search services/i,
    });
    await user.keyboard("{Control>}k{/Control}");
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("SearchModal clear control", () => {
  it("renders a text Clear button instead of an X icon while keeping the separate Close icon", async () => {
    const { user, dialog } = await openModal();
    const input = within(dialog).getByRole("combobox", {
      name: /Search services/i,
    });
    await user.type(input, "birth");

    const clearButton = within(dialog).getByRole("button", {
      name: "Clear search",
    });
    expect(clearButton.textContent?.trim()).toBe("Clear");
    expect(clearButton.querySelector("svg")).toBeNull();

    const closeButton = within(dialog).getByRole("button", {
      name: "Close search",
    });
    expect(closeButton.querySelector("svg")).not.toBeNull();

    await user.click(clearButton);
    expect((input as HTMLInputElement).value).toBe("");
    expect(
      within(dialog).queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
  });

  it("uses the Filipino Burahin label while preserving the accessible clear name", async () => {
    const user = userEvent.setup();
    render(
      <SearchModal lang="fil" entries={entries} categories={categories} />,
    );
    await user.click(screen.getByRole("button", { name: /Maghanap/i }));
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByRole("combobox", {
      name: /Maghanap ng serbisyo/i,
    });
    await user.type(input, "sertipiko");

    const clearButton = within(dialog).getByRole("button", {
      name: "I-clear ang paghahanap",
    });
    expect(clearButton.textContent?.trim()).toBe("Burahin");
  });
});
