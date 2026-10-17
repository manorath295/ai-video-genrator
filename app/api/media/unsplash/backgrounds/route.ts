import { NextRequest, NextResponse } from "next/server";

type UnsplashSearchPhoto = {
  id: string;
  urls: {
    raw?: string;
    regular?: string;
    full?: string;
  };
  links: {
    download_location?: string;
    html?: string;
  };
  user: {
    name: string;
    links: {
      html?: string;
    };
  };
};

type UnsplashSearchResponse = {
  results?: UnsplashSearchPhoto[];
};

type BackgroundRequestItem = {
  slideId: string;
  query: string;
};

type BackgroundResultItem = {
  slideId: string;
  imageUrl: string;
  photoPageUrl?: string;
  photographerName: string;
  photographerUrl?: string;
  unsplashUrl: string;
};

const BASE_URL = "https://api.unsplash.com";
const APP_NAME = process.env.UNSPLASH_APP_NAME || "ai_course_generator";
const UNSPLASH_DEMO_WINDOW_MS = 60 * 60 * 1000;

type CachedPhoto = UnsplashSearchPhoto | null;

const globalForUnsplash = globalThis as typeof globalThis & {
  unsplashQueryCache?: Map<string, CachedPhoto>;
  unsplashRateLimitedUntil?: number;
};

const queryCache =
  globalForUnsplash.unsplashQueryCache ||
  (globalForUnsplash.unsplashQueryCache = new Map<string, CachedPhoto>());

const isRateLimitedNow = () => {
  const until = globalForUnsplash.unsplashRateLimitedUntil || 0;
  return Date.now() < until;
};

const markRateLimited = () => {
  globalForUnsplash.unsplashRateLimitedUntil = Date.now() + UNSPLASH_DEMO_WINDOW_MS;
};

function withUtm(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}utm_source=${encodeURIComponent(APP_NAME)}&utm_medium=referral`;
}

async function searchOnePhoto(
  accessKey: string,
  query: string
): Promise<UnsplashSearchPhoto | null> {
  const cacheKey = query.toLowerCase().trim();
  if (queryCache.has(cacheKey)) {
    return queryCache.get(cacheKey) || null;
  }

  const params = new URLSearchParams({
    query,
    page: "1",
    per_page: "1",
    orientation: "landscape",
    content_filter: "high",
  });

  const res = await fetch(`${BASE_URL}/search/photos?${params.toString()}`, {
    method: "GET",
    headers: {
      Authorization: `Client-ID ${accessKey}`,
      "Accept-Version": "v1",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    if (res.status === 403) {
      markRateLimited();
    }
    const text = await res.text();
    throw new Error(`Unsplash search failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as UnsplashSearchResponse;
  const first = data.results?.[0] || null;
  queryCache.set(cacheKey, first);
  return first;
}

async function triggerDownload(accessKey: string, downloadLocation?: string): Promise<void> {
  if (!downloadLocation) return;

  const res = await fetch(downloadLocation, {
    method: "GET",
    headers: {
      Authorization: `Client-ID ${accessKey}`,
      "Accept-Version": "v1",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    console.warn(`Unsplash download trigger failed (${res.status}): ${text}`);
  }
}

export async function POST(req: NextRequest) {
  try {
    const accessKey = process.env.UNSPLASH_ACCESS_KEY;
    if (!accessKey || isRateLimitedNow()) {
      console.log(`[UNSPLASH] Skipping lookup. accessKey=${Boolean(accessKey)} rateLimited=${isRateLimitedNow()}`);
      return NextResponse.json({
        success: true,
        items: [],
        rateLimited: isRateLimitedNow(),
      });
    }

    const body = (await req.json()) as { items?: BackgroundRequestItem[] };
    const items = (body.items || []).slice(0, 12);

    console.log(`[UNSPLASH] Starting lookup for ${items.length} slide(s)`);

    const results: BackgroundResultItem[] = [];

    for (const item of items) {
      if (isRateLimitedNow()) {
        break;
      }

      const query = item.query?.trim();
      if (!query) continue;

      console.log(`[UNSPLASH] Searching slide ${item.slideId} with query: ${query}`);

      try {
        const photo = await searchOnePhoto(accessKey, query);
        if (!photo) continue;

        // Trigger a download event for API compliance when a photo is selected.
        await triggerDownload(accessKey, photo.links.download_location);

        const imageUrl =
          photo.urls.regular ||
          photo.urls.raw ||
          photo.urls.full;

        if (!imageUrl) continue;

        results.push({
          slideId: item.slideId,
          imageUrl,
          photoPageUrl: withUtm(photo.links.html),
          photographerName: photo.user.name,
          photographerUrl: withUtm(photo.user.links.html),
          unsplashUrl: withUtm("https://unsplash.com" ) || "https://unsplash.com",
        });

        console.log(`[UNSPLASH] Success for slide ${item.slideId}`);
      } catch (error) {
        console.warn(`Unsplash lookup failed for slide ${item.slideId}:`, error);
      }
    }

    console.log(`[UNSPLASH] Completed. Generated ${results.length}/${items.length} slide image(s)`);

    return NextResponse.json({
      success: true,
      items: results,
      rateLimited: isRateLimitedNow(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch backgrounds",
      },
      { status: 500 }
    );
  }
}
