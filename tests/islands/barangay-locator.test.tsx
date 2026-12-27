// @vitest-environment jsdom

import { BarangayLocator } from "@core/islands/BarangayLocator";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

const position = {
  coords: {
    latitude: 14.5951,
    longitude: 120.3918,
  },
  timestamp: Date.now(),
} as GeolocationPosition;

function stubGeolocation(
  getCurrentPosition: Geolocation["getCurrentPosition"],
): void {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: { getCurrentPosition },
  });
}

function geolocationSuccess(success: PositionCallback): void {
  success(position);
}

function mockJsonResponse(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  } as Response;
}

function renderLocator(lang: "en" | "fil" = "en") {
  return render(
    <BarangayLocator
      lang={lang}
      endpoint="https://public.jmrecondo.com/v1/geo/contains"
      municipalityName="Bagac"
      province="Bataan"
    />,
  );
}

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(navigator, "geolocation");
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("BarangayLocator", () => {
  it("does not call geolocation on mount (opt-in only)", () => {
    const getCurrentPosition = vi.fn();
    stubGeolocation(getCurrentPosition);

    renderLocator();

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: /Check my barangay/i }),
    ).toBeTruthy();
  });

  it("shows in-municipality message for Ibaba, Bagac, Bataan", async () => {
    const user = userEvent.setup();
    stubGeolocation(geolocationSuccess);
    const fetchMock = vi.fn(async () =>
      mockJsonResponse({
        barangay: {
          pcode: "PHL.003.001.002.005",
          name: "Ibaba",
          city: "Bagac",
          city_pcode: "PHL.003.001.002",
          province: "Bataan",
          province_pcode: "PHL.003.001",
          region: "Region III (Central Luzon)",
          region_pcode: "PHL.003",
        },
        boundary: {},
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderLocator();
    await user.click(
      screen.getByRole("button", { name: /Check my barangay/i }),
    );

    expect(
      await screen.findByText("You are in Bagac — Brgy. Ibaba"),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://public.jmrecondo.com/v1/geo/contains?lat=14.5951&lng=120.3918",
      expect.anything(),
    );
    expect(screen.getByRole("button", { name: /Check again/i })).toBeTruthy();
  });

  it("shows outside-municipality message with formatted location for another city", async () => {
    const user = userEvent.setup();
    stubGeolocation(geolocationSuccess);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockJsonResponse({
          barangay: {
            name: "Tenejero",
            city: "Balanga",
            province: "Bataan",
          },
        }),
      ),
    );

    renderLocator();
    await user.click(
      screen.getByRole("button", { name: /Check my barangay/i }),
    );

    expect(
      await screen.findByText(
        "You are outside Bagac (Brgy. Tenejero, Balanga, Bataan)",
      ),
    ).toBeTruthy();
  });

  it("shows outside-mapped-barangays message on HTTP 404", async () => {
    const user = userEvent.setup();
    stubGeolocation(geolocationSuccess);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockJsonResponse({ message: "No barangay at this point" }, 404),
      ),
    );

    renderLocator();
    await user.click(
      screen.getByRole("button", { name: /Check my barangay/i }),
    );

    expect(
      await screen.findByText(
        "You are outside Bagac (outside mapped barangays)",
      ),
    ).toBeTruthy();
  });

  it("shows permission denied message and Retry when geolocation rejects with code 1", async () => {
    const user = userEvent.setup();
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback | null) => {
        error?.({
          code: 1,
          message: "User denied geolocation",
        } as GeolocationPositionError);
      },
    );
    stubGeolocation(getCurrentPosition);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    renderLocator();
    await user.click(
      screen.getByRole("button", { name: /Check my barangay/i }),
    );

    expect(
      await screen.findByText(
        "Location access was denied. Allow location access in your browser to check.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: /Retry/i })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows unavailable and a working Retry when fetch fails", async () => {
    const user = userEvent.setup();
    const getCurrentPosition = vi.fn(geolocationSuccess);
    stubGeolocation(getCurrentPosition);
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("Network request failed"))
      .mockResolvedValueOnce(
        mockJsonResponse({
          barangay: {
            name: "Ibaba",
            city: "Bagac",
            province: "Bataan",
          },
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    renderLocator();
    await user.click(
      screen.getByRole("button", { name: /Check my barangay/i }),
    );

    expect(
      await screen.findByText("Location check is unavailable right now."),
    ).toBeTruthy();
    const retry = screen.getByRole("button", { name: /Retry/i });
    expect(retry).toBeTruthy();
    const callsBeforeRetry = getCurrentPosition.mock.calls.length;

    await user.click(retry);
    await waitFor(() => {
      expect(getCurrentPosition.mock.calls.length).toBeGreaterThan(
        callsBeforeRetry,
      );
    });
    expect(
      await screen.findByText("You are in Bagac — Brgy. Ibaba"),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renders Filipino copy when lang is fil", async () => {
    const user = userEvent.setup();
    stubGeolocation(geolocationSuccess);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        mockJsonResponse({
          barangay: {
            name: "Ibaba",
            city: "Bagac",
            province: "Bataan",
          },
        }),
      ),
    );

    renderLocator("fil");
    await user.click(
      screen.getByRole("button", { name: /Suriin ang aking barangay/i }),
    );

    expect(await screen.findByText("Nasa Bagac ka — Brgy. Ibaba")).toBeTruthy();
    expect(
      screen.getByText(
        "Gagamitin lamang ang lokasyon ng iyong browser kapag pinindot. Hindi iniimbak ang koordinado.",
      ),
    ).toBeTruthy();
  });
});
