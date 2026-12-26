// @vitest-environment jsdom

import { CivicFactPopover } from "@core/islands/CivicFactPopover";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const repo = {
  owner: "example-org",
  name: "example-portal",
  branch: "main",
};

const factA = {
  recordId: "finance/fy2024#receipts.total",
  label: "FY 2024 Revenue",
  value: "₱237,775,283.29",
  sourceName: "BLGF",
  sourceTier: "primary-official",
  sourceUrl:
    "https://blgf.gov.ph/wp-content/uploads/2026/01/By-LGU-SRE-2024.xlsx",
  retrievedAt: "2026-11-09",
  filePath: "src/site/content/finance/fy2024.yaml",
};

const factB = {
  recordId: "services/barangay-clearance#fee",
  label: "Barangay clearance fee",
  value: "₱50-100",
  sourceName: "Legacy portal catalog",
  sourceTier: "unverified-legacy",
  filePath: "src/site/content/services/barangay-clearance.yaml",
};

function FactButtons() {
  return (
    <>
      <button type="button" data-civic-fact={JSON.stringify(factA)}>
        BLGF · 2026-11-09
      </button>
      <button type="button" data-civic-fact={JSON.stringify(factB)}>
        Source pending
      </button>
    </>
  );
}

function renderWithFacts(lang: "en" | "fil" = "en") {
  return render(
    <>
      <FactButtons />
      <CivicFactPopover
        lang={lang}
        repo={repo}
        volunteerEmail="volunteer@example.org"
        pageUrl="https://example.org/budget"
      />
    </>,
  );
}

async function openContributorDetails(
  user: ReturnType<typeof userEvent.setup>,
  popover: HTMLElement,
) {
  const details = popover.querySelector("details");
  expect(details).toBeTruthy();
  expect(details?.open).toBe(false);
  const summary = popover.querySelector("summary");
  expect(summary).toBeTruthy();
  if (!summary) throw new Error("Expected contributor summary");
  await user.click(summary);
  expect(details?.open).toBe(true);
}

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
  vi.restoreAllMocks();
});

describe("CivicFactPopover", () => {
  it("opens on Fact A click and shows provenance, contribution links, and copy action", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    renderWithFacts("en");

    const trigger = screen.getByRole("button", { name: /BLGF/i });
    await user.click(trigger);

    const popover = await screen.findByRole("dialog");
    expect(popover.id).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(popover.id);
    expect(popover.textContent).toContain("Primary Official");
    expect(popover.textContent).toContain("BLGF");
    expect(popover.textContent).toContain("2026-11-09");

    const verify = within(popover).getByRole("link", {
      name: /Verify original source/i,
    });
    expect(verify.getAttribute("href")).toBe(factA.sourceUrl);

    expect(
      within(popover).getByText(/Suggest a correction \/ Contribute/i),
    ).toBeTruthy();
    await openContributorDetails(user, popover);

    const report = within(popover).getByRole("link", {
      name: /Report issue/i,
    });
    const reportUrl = new URL(report.getAttribute("href") ?? "");
    expect(reportUrl.origin).toBe("https://github.com");
    expect(reportUrl.pathname).toBe("/example-org/example-portal/issues/new");
    expect(reportUrl.searchParams.get("template")).toBe("data-correction.yml");
    expect(reportUrl.searchParams.get("record")).toBe(factA.recordId);
    expect(reportUrl.searchParams.get("page")).toBe(
      "https://example.org/budget",
    );

    const edit = within(popover).getByRole("link", {
      name: /Edit source file/i,
    });
    expect(edit.getAttribute("href")).toBe(
      "https://github.com/example-org/example-portal/edit/main/src/site/content/finance/fy2024.yaml",
    );

    const history = within(popover).getByRole("link", {
      name: /View history/i,
    });
    expect(history.getAttribute("href")).toBe(
      "https://github.com/example-org/example-portal/commits/main/src/site/content/finance/fy2024.yaml",
    );

    const email = within(popover).getByRole("link", {
      name: /Email volunteer@example\.org/i,
    });
    expect(email.getAttribute("href") ?? "").toMatch(
      /^mailto:volunteer@example\.org/,
    );

    const copy = within(popover).getByRole("button", {
      name: /Copy citation/i,
    });
    await user.click(copy);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(writeText.mock.calls[0]?.[0]).toContain(
      "BLGF (retrieved 2026-11-09)",
    );
    expect(writeText.mock.calls[0]?.[0]).toContain(factA.sourceUrl);
    expect(await within(popover).findByText(/copied/i)).toBeTruthy();
  });

  it("closes cleanly when Escape is pressed", async () => {
    const user = userEvent.setup();
    renderWithFacts("en");

    const trigger = screen.getByRole("button", { name: /BLGF/i });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-controls")).toBe(dialog.id);

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
  });

  it("replaces Fact A with Fact B immediately with no stale provenance URLs", async () => {
    const user = userEvent.setup();
    renderWithFacts("en");

    const factAButton = screen.getByRole("button", { name: /BLGF/i });
    await user.click(factAButton);
    const first = await screen.findByRole("dialog");
    expect(factAButton.getAttribute("aria-expanded")).toBe("true");
    expect(factAButton.getAttribute("aria-controls")).toBe(first.id);
    expect(first.textContent).toContain("Primary Official");
    await openContributorDetails(user, first);
    expect(
      within(first)
        .getByRole("link", { name: /Edit source file/i })
        .getAttribute("href"),
    ).toContain("fy2024.yaml");

    // Rapidly focus/click the second trigger while the first is still open.
    const factBButton = screen.getByRole("button", {
      name: /Source pending/i,
    });
    fireEvent.focus(factBButton);
    fireEvent.click(factBButton);

    const second = await screen.findByRole("dialog");
    expect(factAButton.getAttribute("aria-expanded")).toBe("false");
    expect(factAButton.hasAttribute("aria-controls")).toBe(false);
    expect(factBButton.getAttribute("aria-expanded")).toBe("true");
    expect(factBButton.getAttribute("aria-controls")).toBe(second.id);
    expect(second.textContent).toContain("Source pending verification");
    expect(second.textContent).not.toContain("Primary Official");
    expect(second.textContent).not.toContain("2026-11-09");
    await openContributorDetails(user, second);

    expect(
      within(second)
        .getByRole("link", { name: /Edit source file/i })
        .getAttribute("href"),
    ).toBe(
      "https://github.com/example-org/example-portal/edit/main/src/site/content/services/barangay-clearance.yaml",
    );
    expect(
      within(second)
        .getByRole("link", { name: /View history/i })
        .getAttribute("href"),
    ).toBe(
      "https://github.com/example-org/example-portal/commits/main/src/site/content/services/barangay-clearance.yaml",
    );
    expect(
      within(second).queryByRole("link", {
        name: /Verify original source/i,
      }),
    ).toBeNull();
    expect(second.innerHTML).not.toContain("fy2024.yaml");
  });

  it("exposes a selectable citation fallback when clipboard copy fails", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: vi
          .fn()
          .mockRejectedValue(new Error("Clipboard unavailable")),
      },
      configurable: true,
    });
    renderWithFacts("en");

    await user.click(screen.getByRole("button", { name: /BLGF/i }));
    const popover = await screen.findByRole("dialog");
    await user.click(
      within(popover).getByRole("button", { name: /Copy citation/i }),
    );

    const fallback = (await within(popover).findByRole("textbox", {
      name: /Copy citation/i,
    })) as HTMLInputElement;
    expect(fallback.readOnly).toBe(true);
    expect(fallback.value).toContain("BLGF");
    expect(fallback.value).toContain("retrieved 2026-11-09");
    expect(fallback.value).toContain(factA.sourceUrl);
    expect(within(popover).getByText(/Could not copy citation/i)).toBeTruthy();
  });

  it("does not open on passive focus, but opens from Enter/Space/click/hover and dismisses on outside click or Escape", async () => {
    renderWithFacts("en");
    const factAButton = screen.getByRole("button", { name: /BLGF/i });

    fireEvent.focus(factAButton);
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.keyDown(factAButton, { key: "Enter" });
    expect(await screen.findByRole("dialog")).toBeTruthy();

    fireEvent.mouseDown(document.body);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    fireEvent.keyDown(factAButton, { key: " " });
    expect(await screen.findByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    fireEvent.click(factAButton);
    expect(await screen.findByRole("dialog")).toBeTruthy();

    fireEvent.mouseDown(document.body);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    fireEvent.mouseOver(factAButton);
    expect(await screen.findByRole("dialog")).toBeTruthy();

    fireEvent.mouseOut(factAButton, { relatedTarget: document.body });
    await waitFor(
      () => {
        expect(screen.queryByRole("dialog")).toBeNull();
      },
      { timeout: 1000 },
    );
  });

  it("renders Filipino labels when lang is fil", async () => {
    const user = userEvent.setup();
    renderWithFacts("fil");

    await user.click(screen.getByRole("button", { name: /BLGF/i }));
    const popover = await screen.findByRole("dialog");
    expect(popover.textContent).toContain("Pangunahing Opisyal");
    expect(popover.textContent).toContain("BLGF");
    expect(popover.textContent).toContain("2026-11-09");
    expect(
      within(popover).getByRole("link", {
        name: /I-verify ang orihinal na pinagmulan/i,
      }),
    ).toBeTruthy();
    expect(
      within(popover).getByText(/Magmungkahi ng pagwawasto \/ Mag-ambag/i),
    ).toBeTruthy();
    await openContributorDetails(user, popover);
    expect(
      within(popover).getByRole("link", {
        name: /Mag-ulat ng isyu/i,
      }),
    ).toBeTruthy();
    expect(
      within(popover).getByRole("link", {
        name: /I-edit ang file ng pinagmulan/i,
      }),
    ).toBeTruthy();
    expect(
      within(popover).getByRole("link", {
        name: /Tingnan ang kasaysayan/i,
      }),
    ).toBeTruthy();
    expect(
      within(popover).getByRole("button", {
        name: /Kopyahin ang pagsipi/i,
      }),
    ).toBeTruthy();
    expect(
      within(popover).getByRole("link", {
        name: /I-email ang volunteer@example\.org/i,
      }),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Source pending/i }));
    const pending = await screen.findByRole("dialog");
    expect(pending.textContent).toContain(
      "Hinihintay ang pagpapatunay ng pinagmulan",
    );
    await openContributorDetails(user, pending);
    expect(pending.textContent).toContain(
      "src/site/content/services/barangay-clearance.yaml",
    );
  });
});
