import { NextRequest, NextResponse } from "next/server";

type ImageRequestItem = {
  slideId: string;
  query: string;
};

type ImageResultItem = {
  slideId: string;
  imageUrl: string;
  provider: "flux";
};

type FluxFailureReason = "rate_limited" | "unavailable";

const DEFAULT_MODEL = process.env.HF_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell";

type CachedImage = ImageResultItem;

const globalForFlux = globalThis as typeof globalThis & {
  fluxImageCache?: Map<string, CachedImage>;
};

const fluxCache =
  globalForFlux.fluxImageCache ||
  (globalForFlux.fluxImageCache = new Map<string, CachedImage>());

function buildPrompt(query: string, mode: "course" | "advertisement"): string {
  if (mode === "advertisement") {
    return [
      query,
      "premium commercial product photography",
      "cinematic product advertising, refined studio lighting, 16:9 landscape composition",
      "no text, no lettering, no logo, no watermark",
    ].join(", ");
  }

  return [
    query,
    "cinematic educational course background",
    "high detail, modern design, soft lighting",
    "no text, no watermark, landscape orientation",
  ].join(", ");
}

function getCacheKey(query: string) {
  return `${DEFAULT_MODEL}:${query.toLowerCase().trim()}`;
}

async function generateFluxImage(token: string, prompt: string): Promise<string> {
  // Calling the inference endpoint directly avoids the SDK's response-header
  // handling, which rejects otherwise-valid streamed image responses.
  const response = await fetch(
    `https://router.huggingface.co/hf-inference/models/${encodeURIComponent(DEFAULT_MODEL)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "image/png",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: prompt }),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    const error = new Error(`FLUX request failed (${response.status}): ${detail.slice(0, 300)}`) as Error & {
      reason?: FluxFailureReason;
    };
    error.reason = response.status === 429 ? "rate_limited" : "unavailable";
    throw error;
  }

  const contentType = response.headers.get("content-type") || "image/png";
  if (!contentType.startsWith("image/")) {
    throw new Error(`FLUX returned an unexpected content type: ${contentType}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

export async function POST(req: NextRequest) {
  try {
    const hfToken = process.env.HF_TOKEN;
    if (!hfToken) {
      return NextResponse.json({ success: false, error: "HF_TOKEN is missing" }, { status: 400 });
    }

    const body = (await req.json()) as { items?: ImageRequestItem[]; mode?: "advertisement" };
    const items = (body.items || []).slice(0, 8);
    const mode = body.mode === "advertisement" ? "advertisement" : "course";

    console.log(`[FLUX] Starting image generation for ${items.length} slide(s) using ${DEFAULT_MODEL}`);

    const results: ImageResultItem[] = [];
    let rateLimited = false;

    for (const item of items) {
      const query = item.query?.trim();
      if (!query) continue;

      const cacheKey = getCacheKey(query);
      const cachedImage = fluxCache.get(cacheKey);
      if (cachedImage) {
        console.log(`[FLUX] Cache hit for slide ${item.slideId}`);
        results.push({
          slideId: item.slideId,
          imageUrl: cachedImage.imageUrl,
          provider: "flux",
        });
        continue;
      }

      console.log(`[FLUX] Generating slide ${item.slideId} with prompt: ${query}`);

      try {
        const imageUrl = await generateFluxImage(hfToken, buildPrompt(query, mode));

        console.log(`[FLUX] Success for slide ${item.slideId}`);

        results.push({
          slideId: item.slideId,
          imageUrl,
          provider: "flux",
        });

        fluxCache.set(cacheKey, results[results.length - 1]);
      } catch (error) {
        if ((error as Error & { reason?: FluxFailureReason }).reason === "rate_limited") {
          rateLimited = true;
          console.warn("[FLUX] Rate limit reached; remaining slides may use Unsplash.");
          break;
        }
        console.warn(`[FLUX] Failed for slide ${item.slideId}:`, error);
      }
    }

    console.log(`[FLUX] Completed. Generated ${results.length}/${items.length} slide image(s)`);

    return NextResponse.json({ success: true, items: results, model: DEFAULT_MODEL, rateLimited });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to generate FLUX image",
      },
      { status: 500 }
    );
  }
}
