import { afterEach, describe, expect, it, vi } from "vitest";

const { fetchFeed } = vi.hoisted(() => ({ fetchFeed: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchFeed }));

afterEach(() => {
  vi.useRealTimers();
  vi.resetModules();
  vi.resetAllMocks();
});

describe("public blog feed", () => {
  it("serves the last complete feed when the API becomes unavailable", async () => {
    vi.useFakeTimers();
    const data = { posts: [{ slug: "hotel-pms-migration" }], categories: [], tags: [] };
    fetchFeed.mockResolvedValueOnce(data).mockRejectedValue(new Error("API unavailable"));
    const { readPublicFeed } = await import("@/lib/public-feed");

    await expect(readPublicFeed()).resolves.toEqual({ data, stale: false });
    await expect(readPublicFeed()).resolves.toEqual({ data, stale: false });
    expect(fetchFeed).toHaveBeenCalledTimes(1);

    vi.setSystemTime(Date.now() + 61_000);
    await expect(readPublicFeed()).resolves.toEqual({ data, stale: true });

    vi.setSystemTime(Date.now() + 24 * 60 * 60_000);
    await expect(readPublicFeed()).rejects.toThrow("API unavailable");
  });
});
