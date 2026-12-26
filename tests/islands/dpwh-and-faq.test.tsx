// @vitest-environment jsdom

import { DPWHTable } from "@core/islands/DPWHTable";
import { ServiceFaqAccordion } from "@core/islands/ServiceFaqAccordion";
import type { DpwhProject, Provenance } from "@core/schemas";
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
  vi.restoreAllMocks();
});

const provenance: Provenance = {
  sourceName: "DPWH Transparency Portal",
  sourceTier: "primary-official",
  sourceUrl: "https://transparency.dpwh.gov.ph/",
  retrievedAt: "2026-10-25",
};

const sourceFilePath = "src/site/content/dpwh/projects.json";

const projects: DpwhProject[] = [
  {
    id: "26CO0035",
    name: "Multi-Purpose Building",
    location: "Barangay Saysain",
    category: "Buildings and Facilities",
    contractor: "Not yet awarded",
    cost: 0,
    status: 0,
    statusLabel: "For Procurement",
    date: null,
    year: 2026,
  },
  {
    id: "25CO0048",
    name: "Gov JJ Linao Road Widening",
    location: "Bagac, Bataan",
    category: "Roads",
    contractor: "Supreme Builders Construction",
    cost: 43_425_000,
    status: 100,
    statusLabel: "Completed",
    date: "2026-02-15",
    year: 2025,
  },
  {
    id: "25CO0054",
    name: "Road Safety Lighting",
    location: "Bagac, Bataan",
    category: "Roads",
    contractor: "Core Check Construction",
    cost: 48_250_000,
    status: 70.69,
    statusLabel: "Ongoing",
    date: "2026-02-14",
    year: 2025,
  },
  {
    id: "25CO00310",
    name: "Umagol River Flood Mitigation",
    location: "Barangay Umagol",
    category: "Flood Control and Drainage",
    contractor: "Luck-Well Construction",
    cost: 120_653_950,
    status: 100,
    statusLabel: "Completed",
    date: "2026-04-15",
    year: 2025,
  },
  {
    id: "25CO0100",
    name: "Binukawan Water Supply System",
    location: "Barangay Binukawan",
    category: "Water Supply",
    contractor: "Water Works Inc",
    cost: 2_500_000,
    status: 100,
    statusLabel: "Completed",
    date: "2026-01-01",
    year: 2025,
  },
  {
    id: "25CO0055",
    name: "Parang Bridge Rehabilitation",
    location: "Barangay Parang",
    category: "Bridges",
    contractor: "Bridge Builders Corp",
    cost: 15_000_000,
    status: 100,
    statusLabel: "Completed",
    date: "2026-03-01",
    year: 2025,
  },
];

function renderTable(pageSize = 10) {
  return render(
    <DPWHTable
      lang="en"
      projects={projects}
      provenance={provenance}
      sourceFilePath={sourceFilePath}
      pageSize={pageSize}
    />,
  );
}

describe("DPWHTable", () => {
  it("filters projects by category tab AND text search input", async () => {
    const user = userEvent.setup();
    renderTable();

    await user.click(screen.getByRole("tab", { name: "Roads & Bridges" }));
    await waitFor(() => {
      expect(screen.getByText("Gov JJ Linao Road Widening")).toBeTruthy();
    });
    expect(screen.getByText("Parang Bridge Rehabilitation")).toBeTruthy();
    expect(screen.queryByText("Umagol River Flood Mitigation")).toBeNull();
    expect(screen.queryByText("Multi-Purpose Building")).toBeNull();

    await user.click(screen.getByRole("tab", { name: "Flood Control" }));
    await waitFor(() => {
      expect(screen.getByText("Umagol River Flood Mitigation")).toBeTruthy();
    });
    expect(screen.queryByText("Gov JJ Linao Road Widening")).toBeNull();

    await user.click(screen.getByRole("tab", { name: "All" }));
    const input = screen.getByRole("textbox", {
      name: /Filter projects/i,
    });
    await user.type(input, "Luck-Well");
    await waitFor(() => {
      expect(screen.getByText("Umagol River Flood Mitigation")).toBeTruthy();
    });
    expect(screen.queryByText("Multi-Purpose Building")).toBeNull();

    await user.clear(input);
    await user.type(input, "25CO0048");
    await waitFor(() => {
      expect(screen.getByText("Gov JJ Linao Road Widening")).toBeTruthy();
    });
    expect(screen.queryByText("Umagol River Flood Mitigation")).toBeNull();

    await user.clear(input);
    await user.type(input, "Barangay Parang");
    await waitFor(() => {
      expect(screen.getByText("Parang Bridge Rehabilitation")).toBeTruthy();
    });
    expect(screen.queryByText("Gov JJ Linao Road Widening")).toBeNull();
  });

  it("formats peso budgets right-aligned with tabular-nums and renders earth-toned status badges", () => {
    renderTable();

    const amount = screen.getByText("₱120,653,950.00");
    const amountCell = amount.closest("td");
    expect(amountCell).toBeTruthy();
    expect(amountCell?.className).toContain("tabular-nums");
    expect(amountCell?.className).toContain("text-right");

    expect(screen.getAllByText("Completed").length).toBeGreaterThan(0);
    expect(screen.getByText("Ongoing")).toBeTruthy();
    expect(screen.getByText("For Procurement")).toBeTruthy();
  });

  it("paginates with Load more and Show all", async () => {
    const user = userEvent.setup();
    const { container } = renderTable(2);

    expect(screen.getByText("Showing 2 of 6")).toBeTruthy();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Load more" }));
    expect(screen.getByText("Showing 4 of 6")).toBeTruthy();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(4);

    await user.click(screen.getByRole("button", { name: "Show all" }));
    expect(screen.getByText("Showing 6 of 6")).toBeTruthy();
    expect(container.querySelectorAll("tbody tr")).toHaveLength(6);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Show all" })).toBeNull();
  });

  it("attaches one data-civic-fact provenance trigger button per row using serializeCivicFact", () => {
    const { container } = renderTable();

    const triggers = container.querySelectorAll("[data-civic-fact]");
    expect(triggers).toHaveLength(projects.length);

    const ids = new Set<string>();
    for (const trigger of triggers) {
      expect(trigger.tagName).toBe("BUTTON");
      const raw = trigger.getAttribute("data-civic-fact");
      expect(raw).toBeTruthy();
      const payload = JSON.parse(raw ?? "{}") as Record<string, unknown>;
      expect(payload.sourceName).toBe("DPWH Transparency Portal");
      expect(payload.sourceTier).toBe("primary-official");
      expect(payload.retrievedAt).toBe("2026-10-25");
      expect(payload.filePath).toBe(sourceFilePath);
      ids.add(String(payload.recordId ?? ""));
    }

    for (const project of projects) {
      expect([...ids].some((recordId) => recordId.includes(project.id))).toBe(
        true,
      );
    }

    const firstRow = screen.getByText("Multi-Purpose Building").closest("tr");
    expect(firstRow).toBeTruthy();
    if (firstRow) {
      expect(
        within(firstRow).getByRole("button", { name: /Source/i }),
      ).toBeTruthy();
    }
  });

  it("ranks funded projects ahead of 0-cost procurement rows while preserving group order", () => {
    const { container } = renderTable();
    const rows = [...container.querySelectorAll("tbody tr")];
    const names = rows.map(
      (row) =>
        row.querySelectorAll("td:first-child span")[1]?.textContent ?? "",
    );
    const procurementIndex = names.indexOf("Multi-Purpose Building");
    expect(procurementIndex).toBe(names.length - 1);
    expect(names[0]).toBe("Gov JJ Linao Road Widening");
    expect(names[1]).toBe("Road Safety Lighting");
    expect(names[2]).toBe("Umagol River Flood Mitigation");
  });
});

describe("ServiceFaqAccordion", () => {
  const items = [
    {
      question: "Can I request online?",
      answer: "No. Requests are made in person at the office.",
    },
    {
      question: "How much is the fee?",
      answer: "₱150 per certified copy.",
    },
  ];

  it("uses real button triggers and expands/collapses answers with Enter and Space", async () => {
    const user = userEvent.setup();
    const { container } = render(<ServiceFaqAccordion items={items} />);

    const triggers = screen.getAllByRole("button");
    expect(triggers).toHaveLength(2);
    for (const trigger of triggers) {
      expect(trigger.tagName).toBe("BUTTON");
    }
    expect(container.querySelectorAll("div[role='button']")).toHaveLength(0);
    expect(screen.queryByText(items[0].answer)).toBeNull();

    const first = triggers[0];
    if (!first) throw new Error("Expected first FAQ trigger");
    first.focus();
    expect(first.getAttribute("aria-expanded")).toBe("false");

    await user.keyboard("{Enter}");
    expect(first.getAttribute("aria-expanded")).toBe("true");
    expect(await screen.findByText(items[0].answer)).toBeTruthy();

    await user.keyboard(" ");
    await waitFor(() => {
      expect(first.getAttribute("aria-expanded")).toBe("false");
      expect(screen.queryByText(items[0].answer)).toBeNull();
    });

    const second = triggers[1];
    if (!second) throw new Error("Expected second FAQ trigger");
    second.focus();
    await user.keyboard(" ");
    expect(second.getAttribute("aria-expanded")).toBe("true");
    expect(await screen.findByText(items[1].answer)).toBeTruthy();

    await user.keyboard("{Enter}");
    await waitFor(() => {
      expect(second.getAttribute("aria-expanded")).toBe("false");
      expect(screen.queryByText(items[1].answer)).toBeNull();
    });
  });
});
