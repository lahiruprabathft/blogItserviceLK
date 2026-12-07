import { fetchFeed, type FeedData } from "./api";

const freshFor = 60_000;
const staleFor = 24 * 60 * 60_000;

let lastGood: { data: FeedData; receivedAt: number } | undefined;
let inFlight: Promise<FeedData> | undefined;

export async function readPublicFeed(): Promise<{ data: FeedData; stale: boolean }> {
  if (lastGood && Date.now() - lastGood.receivedAt < freshFor) {
    return { data: lastGood.data, stale: false };
  }

  inFlight ??= fetchFeed()
    .then((data) => {
      if (
        !Array.isArray(data?.posts) ||
        !Array.isArray(data.categories) ||
        !Array.isArray(data.tags)
      ) {
        throw new Error("Invalid blog feed response");
      }
      lastGood = { data, receivedAt: Date.now() };
      return data;
    })
    .finally(() => {
      inFlight = undefined;
    });

  try {
    return { data: await inFlight, stale: false };
  } catch (error) {
    if (!lastGood || Date.now() - lastGood.receivedAt >= staleFor) throw error;
    return { data: lastGood.data, stale: true };
  }
}

const xmlEntities: Record<string, string> = {
  "<": "&lt;",
  ">": "&gt;",
  "&": "&amp;",
  "'": "&apos;",
  '"': "&quot;",
};

export function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => xmlEntities[character] ?? character);
}

export function feedUnavailable() {
  return new Response("The blog feed is temporarily unavailable.", {
    status: 503,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "retry-after": "120",
    },
  });
}
