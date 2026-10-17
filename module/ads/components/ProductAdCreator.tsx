"use client";

import { Player } from "@remotion/player";
import { useEffect, useState } from "react";
import { ProductAdComposition, productAdDurationInFrames, type AdScene } from "@/remotion/ProductAdComposition";

type StoryScene = { title: string; caption: string; voiceover: string; imagePrompt: string; stockQuery: string; imageSource: "unsplash" | "flux" };
type Storyboard = { brandName: string; headline: string; callToAction: string; scenes: StoryScene[] };
type Background = { slideId: string; imageUrl: string; provider: "flux" | "unsplash" };
type Voiceover = { sceneId: string; audioUrl: string };
type SavedAd = { id: string; productName: string; storyboard: Storyboard; assets: { backgrounds: Background[]; voiceovers: Voiceover[] }; createdAt: string };

const asImageRequest = (scenes: Array<{ scene: StoryScene; index: number }>, useStockQuery = false) =>
  scenes.map(({ scene, index }) => ({ slideId: String(index), query: useStockQuery ? scene.stockQuery : scene.imagePrompt }));

export default function ProductAdCreator() {
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("");
  const [style, setStyle] = useState("premium cosmetic, soft studio lighting, elegant");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [backgrounds, setBackgrounds] = useState<Background[]>([]);
  const [voiceovers, setVoiceovers] = useState<Voiceover[]>([]);
  const [history, setHistory] = useState<SavedAd[]>([]);

  useEffect(() => {
    void fetch("/api/ads").then((response) => response.json()).then((data) => {
      if (data.success) setHistory(data.ads || []);
    });
  }, []);

  const openSavedAd = (ad: SavedAd) => {
    setStoryboard(ad.storyboard);
    setBackgrounds(ad.assets.backgrounds || []);
    setVoiceovers(ad.assets.voiceovers || []);
    setError(null);
  };

  const generateAd = async () => {
    if (![productName, description, audience, style].every((value) => value.trim())) {
      setError("Complete all fields to generate your ad.");
      return;
    }

    setLoading(true);
    setError(null);
    setStoryboard(null);
    setBackgrounds([]);
    setVoiceovers([]);
    try {
      const storyboardResponse = await fetch("/api/ads/storyboard", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, description, audience, style }),
      });
      const storyboardData = await storyboardResponse.json();
      if (!storyboardData.success) throw new Error(storyboardData.error || "Could not create the ad storyboard");
      const nextStoryboard = storyboardData.storyboard as Storyboard;
      setStoryboard(nextStoryboard);

      const indexedScenes = nextStoryboard.scenes.map((scene, index) => ({ scene, index }));
      const stockScenes = indexedScenes.filter(({ scene }) => scene.imageSource === "unsplash");
      const bespokeScenes = indexedScenes.filter(({ scene }) => scene.imageSource === "flux");
      const unsplashResponse = stockScenes.length ? await fetch("/api/media/unsplash/backgrounds", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: asImageRequest(stockScenes, true) }),
      }) : null;
      const unsplashData = unsplashResponse ? await unsplashResponse.json() : { items: [] };
      const unsplashItems = ((unsplashData.items || []) as Omit<Background, "provider">[]).map((item) => ({ ...item, provider: "unsplash" as const }));
      const missingStockScenes = stockScenes.filter(({ index }) => !unsplashItems.some((item) => item.slideId === String(index)));

      // Stock imagery is best for real people. Flux fills missing stock images and creates unique branded product scenes.
      const fluxRequestScenes = [...bespokeScenes, ...missingStockScenes];
      const fluxResponse = fluxRequestScenes.length ? await fetch("/api/media/flux/backgrounds", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "advertisement", items: asImageRequest(fluxRequestScenes) }),
      }) : null;
      const fluxData = fluxResponse ? await fluxResponse.json() : { items: [] };
      const fluxItems = (fluxData.items || []) as Background[];
      let allItems = [...unsplashItems, ...fluxItems];

      if (fluxData.rateLimited) {
        const missingAfterFlux = indexedScenes.filter(({ index }) => !allItems.some((item) => item.slideId === String(index)));
        if (missingAfterFlux.length) {
          const fallbackResponse = await fetch("/api/media/unsplash/backgrounds", {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: asImageRequest(missingAfterFlux, true) }),
          });
          const fallbackData = await fallbackResponse.json();
          allItems = [...allItems, ...((fallbackData.items || []) as Omit<Background, "provider">[]).map((item) => ({ ...item, provider: "unsplash" as const }))];
        }
      }
      setBackgrounds(allItems);

      const voiceResponse = await fetch("/api/ads/voiceover", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: nextStoryboard.scenes.map((scene, index) => ({ sceneId: String(index), text: scene.voiceover })) }),
      });
      const voiceData = await voiceResponse.json();
      const nextVoiceovers = voiceData.success ? (voiceData.items || []) as Voiceover[] : [];
      setVoiceovers(nextVoiceovers);

      if (allItems.length === nextStoryboard.scenes.length) {
        const saveResponse = await fetch("/api/ads", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productName, description, audience, style, storyboard: nextStoryboard, assets: { backgrounds: allItems, voiceovers: nextVoiceovers } }),
        });
        const saveData = await saveResponse.json();
        if (saveData.success) setHistory((saved) => [saveData.ad, ...saved]);
      }

      if (allItems.length !== nextStoryboard.scenes.length) setError("Some images could not be generated. Try again to complete all eight scenes.");
      else if (!voiceData.success || nextVoiceovers.length !== 8) setError("The ad visuals were saved, but one or more voice-over clips could not be created. Check FONADA_API_KEY and try again.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the product ad");
    } finally {
      setLoading(false);
    }
  };

  const adScenes: AdScene[] = storyboard?.scenes.map((scene, index) => ({
    title: scene.title,
    caption: scene.caption,
    imageUrl: backgrounds.find((image) => image.slideId === String(index))?.imageUrl || "",
    audioUrl: voiceovers.find((voice) => voice.sceneId === String(index))?.audioUrl,
  })).filter((scene) => scene.imageUrl) || [];

  return <div className="mx-auto max-w-6xl p-8">
    <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-pink-600">Product ad studio</p><h1 className="mt-2 text-4xl font-bold text-gray-900 dark:text-white">Create a 30-second product advertisement</h1><p className="mt-3 max-w-2xl text-gray-600 dark:text-gray-400">Unsplash provides natural people and lifestyle moments first. Flux creates bespoke product scenes. Each scene has a conversational voice-over and smooth transition.</p></div>
    <section className="rounded-2xl bg-white p-6 shadow-lg dark:bg-neutral-800"><div className="grid gap-4 md:grid-cols-2"><Field label="Product name" value={productName} onChange={setProductName} placeholder="Glow Renewal Vitamin-C Cream" /><Field label="Target audience" value={audience} onChange={setAudience} placeholder="Skincare-conscious adults aged 25-40" /><Field label="Product description" value={description} onChange={setDescription} placeholder="Lightweight brightening moisturizer with vitamin C" /><Field label="Visual style" value={style} onChange={setStyle} placeholder="Premium, warm, editorial" /></div><button onClick={generateAd} disabled={loading} className="mt-6 rounded-lg bg-gradient-to-r from-pink-600 to-violet-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{loading ? "Creating 30-second ad..." : "Generate 30-second ad"}</button></section>
    {error && <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700 dark:bg-red-950/30 dark:text-red-300">{error}</p>}
    {history.length > 0 && <section className="mt-8"><h2 className="text-xl font-semibold text-gray-900 dark:text-white">Saved advertisements</h2><div className="mt-3 flex flex-wrap gap-3">{history.map((ad) => <button key={ad.id} onClick={() => openSavedAd(ad)} className="rounded-lg border bg-white px-4 py-3 text-left shadow-sm hover:border-pink-400 dark:border-neutral-700 dark:bg-neutral-800"><span className="block font-medium text-gray-900 dark:text-white">{ad.productName}</span><span className="text-xs text-gray-500">Open saved 30-second ad</span></button>)}</div></section>}
    {storyboard && <section className="mt-8 space-y-6"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{storyboard.scenes.map((scene, index) => { const image = backgrounds.find((item) => item.slideId === String(index)); const voice = voiceovers.find((item) => item.sceneId === String(index)); return <article key={scene.title} className="overflow-hidden rounded-xl border bg-white dark:border-neutral-700 dark:bg-neutral-800">{image ? <img src={image.imageUrl} alt={scene.title} className="aspect-video w-full object-cover" /> : <div className="aspect-video animate-pulse bg-gray-200 dark:bg-neutral-700" />}<div className="p-4"><p className="text-xs font-semibold text-pink-600">SCENE {index + 1} {image ? `- ${image.provider.toUpperCase()}` : ""}</p><h2 className="mt-1 font-semibold text-gray-900 dark:text-white">{scene.title}</h2><p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{scene.caption}</p><p className="mt-3 border-t pt-3 text-xs italic text-gray-500 dark:border-neutral-700 dark:text-gray-400">Voice: &quot;{scene.voiceover}&quot; {voice ? "ready" : "pending"}</p></div></article>; })}</div>{adScenes.length >= 4 && <section className="overflow-hidden rounded-xl bg-black shadow-xl"><Player component={ProductAdComposition} inputProps={{ brandName: storyboard.brandName, headline: storyboard.headline, callToAction: storyboard.callToAction, scenes: adScenes, fps: 30 }} durationInFrames={productAdDurationInFrames(adScenes.length)} compositionWidth={1280} compositionHeight={720} fps={30} controls style={{ width: "100%" }} /></section>}</section>}
  </div>;
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">{label}<input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-pink-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white" /></label>;
}
