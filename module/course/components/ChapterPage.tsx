"use client";

import { Player } from "@remotion/player";
import { SlideComposition } from "@/remotion/SlideComposition";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";


interface Slide {
    id: string;
    title: string;
    subtitle: string | null;
    audioFileName: string | null;
    interactiveCode: string | null;
    narration: string;
}

interface SlideBackground {
    imageUrl: string;
    provider: "unsplash" | "flux";
    photoPageUrl?: string;
    photographerName: string;
    photographerUrl?: string;
    unsplashUrl?: string;
}

interface Chapter {
    id: string;
    chapterTitle: string;
    slides: Slide[];
}

interface Course {
    id: string;
    courseName: string;
}

export default function ChapterPage({
    courseId,
    chapterId,
    chapter,
    course,
}: {
    courseId: string;
    chapterId: string;
    chapter: Chapter;
    course: Course;
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [slideBackgrounds, setSlideBackgrounds] = useState<Record<string, SlideBackground>>({});
    const router = useRouter();
    const handleGenerateVideo = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `/api/course/${courseId}/chapter/${chapterId}/generate-video`,
                {
                    method: "POST",
                }
            );

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || "Failed to generate video");
            }

            // Reload page to show generated slides
           router.refresh(); 
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const hasSlides = chapter.slides && chapter.slides.length > 0;
    const fps = 30;

    const backgroundRequestItems = useMemo(
        () =>
            chapter.slides.map((slide) => ({
                slideId: slide.id,
                query: `${slide.title} ${slide.subtitle || ""} ${chapter.chapterTitle}`.trim(),
            })),
        [chapter.chapterTitle, chapter.slides]
    );

    useEffect(() => {
        const loadBackgrounds = async () => {
            if (!hasSlides) {
                return;
            }

            const mergeBackgrounds = (items: Array<{
                slideId: string;
                imageUrl: string;
                provider: "unsplash" | "flux";
                photoPageUrl?: string;
                photographerName?: string;
                photographerUrl?: string;
                unsplashUrl?: string;
            }>) => {
                const map: Record<string, SlideBackground> = {};
                for (const item of items) {
                    map[item.slideId] = {
                        imageUrl: item.imageUrl,
                        provider: item.provider,
                        photoPageUrl: item.photoPageUrl,
                        photographerName: item.photographerName || "Hugging Face / Unsplash",
                        photographerUrl: item.photographerUrl,
                        unsplashUrl: item.unsplashUrl,
                    };
                }
                return map;
            };

            try {
                console.log(`[BG] Loading slide backgrounds for chapter ${chapter.chapterTitle}`);

                const fluxResponse = await fetch("/api/media/flux/backgrounds", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ items: backgroundRequestItems }),
                });

                let fluxItems: Array<{
                    slideId: string;
                    imageUrl: string;
                    provider: "flux";
                }> = [];
                let fluxRateLimited = false;

                if (fluxResponse.ok) {
                    const fluxData = await fluxResponse.json() as {
                        success?: boolean;
                        rateLimited?: boolean;
                        items?: Array<{
                            slideId: string;
                            imageUrl: string;
                            provider: "flux";
                        }>;
                    };

                    if (fluxData.success && fluxData.items?.length) {
                        fluxItems = fluxData.items;
                        console.log(`[BG] FLUX returned ${fluxItems.length}/${chapter.slides.length} slide(s)`);
                    }
                    fluxRateLimited = fluxData.rateLimited === true;
                } else {
                    console.log(`[BG] FLUX request failed with status ${fluxResponse.status}`);
                }

                if (fluxItems.length === chapter.slides.length) {
                    console.log(`[BG] Using FLUX only for all slide backgrounds`);
                    setSlideBackgrounds(mergeBackgrounds(fluxItems));
                    return;
                }

                const missingSlides = chapter.slides
                    .filter((slide) => !fluxItems.some((item) => item.slideId === slide.id))
                    .map((slide) => ({
                        slideId: slide.id,
                        query: `${slide.title} ${slide.subtitle || ""} ${chapter.chapterTitle}`.trim(),
                    }));

                let unsplashItems: Array<{
                    slideId: string;
                    imageUrl: string;
                    provider: "unsplash";
                    photoPageUrl?: string;
                    photographerName: string;
                    photographerUrl?: string;
                    unsplashUrl?: string;
                }> = [];

                if (missingSlides.length > 0 && fluxRateLimited) {
                    console.log(`[BG] FLUX rate-limited; using Unsplash for ${missingSlides.length} remaining slide(s)`);
                    const unsplashResponse = await fetch("/api/media/unsplash/backgrounds", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ items: missingSlides }),
                    });

                    if (unsplashResponse.ok) {
                        const unsplashData = await unsplashResponse.json() as {
                            success?: boolean;
                            items?: Array<{
                                slideId: string;
                                imageUrl: string;
                                photoPageUrl?: string;
                                photographerName: string;
                                photographerUrl?: string;
                                unsplashUrl?: string;
                            }>;
                        };

                        if (unsplashData.success && unsplashData.items?.length) {
                            unsplashItems = unsplashData.items.map((item) => ({
                                slideId: item.slideId,
                                imageUrl: item.imageUrl,
                                provider: "unsplash" as const,
                                photoPageUrl: item.photoPageUrl,
                                photographerName: item.photographerName,
                                photographerUrl: item.photographerUrl,
                                unsplashUrl: item.unsplashUrl,
                            }));
                            console.log(`[BG] Unsplash returned ${unsplashItems.length}/${missingSlides.length} slide(s)`);
                        }
                    } else {
                        console.log(`[BG] Unsplash request failed with status ${unsplashResponse.status}`);
                    }
                }

                if (missingSlides.length > 0 && !fluxRateLimited) {
                    console.warn("[BG] FLUX did not return every image, but was not rate-limited. Unsplash fallback was not used.");
                }

                console.log(`[BG] Final background count: ${fluxItems.length + unsplashItems.length}/${chapter.slides.length}`);

                setSlideBackgrounds(mergeBackgrounds([...fluxItems, ...unsplashItems]));
            } catch {
                // Keep video generation resilient even if background lookup fails.
            }
        };

        void loadBackgrounds();
    }, [backgroundRequestItems, hasSlides]);

    // Calculate duration for each slide based on word count (approx 150 words per minute / 2.5 words per second)
    const slidesWithDuration = chapter.slides.map((slide) => {
        const wordCount = slide.narration.split(" ").length;
        const durationInSeconds = Math.max(5, Math.ceil(wordCount / 2.5));
        return {
            ...slide,
            durationInFrames: durationInSeconds * fps,
        };
    });

    const totalDurationInFrames = hasSlides
        ? slidesWithDuration.reduce((acc, slide) => acc + slide.durationInFrames, 0)
        : 90;

    return (
        <div className="min-h-screen bg-gray-50 p-8 dark:bg-neutral-900">
            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
                        {course.courseName}
                    </h1>
                    <h2 className="text-xl text-gray-600 dark:text-gray-400">
                        {chapter.chapterTitle}
                    </h2>
                </div>

                {/* Video Player or Generate Button */}
                {hasSlides ? (
                    <div className="space-y-8">
                        {Object.keys(slideBackgrounds).length > 0 && (
                            <section className="rounded-lg bg-white p-6 shadow-lg dark:bg-neutral-800">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Generated slide images</h3>
                                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">These are the backgrounds used in the video below.</p>
                                    </div>
                                    <Badge variant="secondary" className="bg-cyan-500/15 text-cyan-300">FLUX first</Badge>
                                </div>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {chapter.slides.map((slide, index) => {
                                        const background = slideBackgrounds[slide.id];
                                        if (!background) return null;

                                        return (
                                            <article key={slide.id} className="overflow-hidden rounded-lg border border-gray-200 dark:border-neutral-700">
                                                <img
                                                    src={background.imageUrl}
                                                    alt={`Slide ${index + 1}: ${slide.title}`}
                                                    className="aspect-video w-full object-cover"
                                                />
                                                <div className="flex items-center justify-between gap-3 p-3">
                                                    <p className="line-clamp-2 text-sm font-medium text-gray-900 dark:text-white">Slide {index + 1}: {slide.title}</p>
                                                    <Badge variant="secondary" className={background.provider === "flux" ? "shrink-0 bg-cyan-500/15 text-cyan-300" : "shrink-0 bg-amber-500/15 text-amber-300"}>
                                                        {background.provider === "flux" ? "FLUX" : "Unsplash"}
                                                    </Badge>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        )}

                    <div className="rounded-lg bg-white p-6 shadow-lg dark:bg-neutral-800">
                        <Player
                            component={SlideComposition}
                            inputProps={{
                                slides: slidesWithDuration.map((slide) => ({
                                    title: slide.title,
                                    subtitle: slide.subtitle || undefined,
                                    audioFileName: slide.audioFileName || undefined,
                                    interactiveCode: slide.interactiveCode || undefined,
                                    narration: slide.narration,
                                    durationInFrames: slide.durationInFrames,
                                    backgroundImageUrl: slideBackgrounds[slide.id]?.imageUrl,
                                    imageAttribution: slideBackgrounds[slide.id]
                                        ? {
                                            provider: slideBackgrounds[slide.id].provider,
                                            photoPageUrl: slideBackgrounds[slide.id].photoPageUrl,
                                            photographerName: slideBackgrounds[slide.id].photographerName,
                                            photographerUrl: slideBackgrounds[slide.id].photographerUrl,
                                            unsplashUrl: slideBackgrounds[slide.id].unsplashUrl,
                                        }
                                        : undefined,
                                })),
                                fps,
                            }}
                            durationInFrames={totalDurationInFrames}
                            compositionWidth={1280}
                            compositionHeight={720}
                            fps={fps}
                            controls
                            style={{
                                width: "100%",
                                maxWidth: "1280px",
                                margin: "0 auto",
                            }}
                        />

                        <div className="mt-6">
                            <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                                Slides ({chapter.slides.length})
                            </h3>
                            <div className="grid gap-4 md:grid-cols-2">
                                {chapter.slides.map((slide, index) => (
                                    <div
                                        key={slide.id}
                                        className="rounded-md border border-gray-200 p-4 dark:border-neutral-700"
                                    >
                                        <div className="mb-2 flex items-center justify-between text-sm font-medium text-gray-500 dark:text-gray-400">
                                            <span>Slide {index + 1}</span>
                                            {slideBackgrounds[slide.id] && (
                                                <Badge
                                                    variant="secondary"
                                                    className={slideBackgrounds[slide.id].provider === "flux"
                                                        ? "bg-cyan-500/15 text-cyan-300"
                                                        : "bg-amber-500/15 text-amber-300"}
                                                >
                                                    {slideBackgrounds[slide.id].provider === "flux" ? "FLUX" : "Unsplash"}
                                                </Badge>
                                            )}
                                        </div>
                                        <h4 className="font-semibold text-gray-900 dark:text-white">
                                            {slide.title}
                                        </h4>
                                        {slide.subtitle && (
                                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                                {slide.subtitle}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    </div>
                ) : (
                    <div className="rounded-lg bg-white p-12 text-center shadow-lg dark:bg-neutral-800">
                        <h3 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                            No video generated yet
                        </h3>
                        <p className="mb-6 text-gray-600 dark:text-gray-400">
                            Generate AI-powered video slides for this chapter with narration
                        </p>

                        {error && (
                            <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleGenerateVideo}
                            disabled={loading}
                            className="rounded-md bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? "Generating..." : "Generate Video"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
