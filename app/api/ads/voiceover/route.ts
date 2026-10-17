import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { audioGenerator } from "@/module/course/services/audio-generator";
import { headers } from "next/headers";

type VoiceoverItem = { sceneId: string; text: string };

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { items } = await req.json() as { items?: VoiceoverItem[] };
    if (!Array.isArray(items) || items.length !== 8 || items.some((item) => !item.sceneId || !item.text?.trim())) {
      return NextResponse.json({ success: false, error: "Eight voice-over lines are required" }, { status: 400 });
    }

    const generated: Array<{ sceneId: string; audioUrl: string }> = [];
    for (const item of items) {
      try {
        const audioUrl = await audioGenerator.generateAudio(item.text, `ad-${item.sceneId}`);
        generated.push({ sceneId: item.sceneId, audioUrl });
      } catch (error) {
        console.warn(`Ad voice-over failed for scene ${item.sceneId}:`, error);
      }
    }

    return NextResponse.json({ success: true, items: generated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Failed to generate voice-over" }, { status: 500 });
  }
}
