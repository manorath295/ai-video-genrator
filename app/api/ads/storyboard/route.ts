import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { geminiModel } from "@/lib/langchain/models";
import { headers } from "next/headers";
import { z } from "zod";

const StoryboardSchema = z.object({
  brandName: z.string().min(1).max(80),
  headline: z.string().min(1).max(70),
  callToAction: z.string().min(1).max(50),
  scenes: z.array(z.object({
    title: z.string().min(1).max(50),
    caption: z.string().min(1).max(90),
    voiceover: z.string().min(8).max(70),
    imageSource: z.enum(["unsplash", "flux"]),
    stockQuery: z.string().min(3).max(120),
    imagePrompt: z.string().min(20).max(600),
  })).length(8),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { productName, description, audience, style } = await req.json();
    if (![productName, description, audience, style].every((value) => typeof value === "string" && value.trim())) {
      return NextResponse.json({ success: false, error: "Product name, description, audience, and style are required" }, { status: 400 });
    }

    const storyboardModel = geminiModel.withStructuredOutput(StoryboardSchema);
    const storyboard = await storyboardModel.invoke(`
Create a 30-second premium product advertisement storyboard for:
Product: ${productName}
Description: ${description}
Audience: ${audience}
Visual style: ${style}

Return exactly eight scenes. The scenes must flow from a relatable hook, product reveal, first use, close detail, benefit, lifestyle use, social proof feeling, to a final product hero and call-to-action.
Each scene needs a short, natural first-person voiceover line that sounds like the person in the scene is talking to a friend about their experience. It must explain a relatable moment or benefit, never merely read the title or caption. Keep each line under 12 words and short enough for roughly 3 seconds.
Each imagePrompt must describe only visual content and explicitly say "no text, no lettering, no logo, no watermark" because all text is rendered later in the video. Include a relatable, diverse adult person in scenes 1 through 7, looking naturally toward camera or talking while using/enjoying the product. For cosmetics, skincare, grooming, and fashion, show an adult person suited to the requested audience; never depict children. The final scene can be a premium hero product shot.
Set imageSource to "unsplash" for real people, lifestyle, or broadly available stock-photo scenes. Set imageSource to "flux" for unique branded product hero shots, unusual concepts, or scenes where the exact product should appear.
Provide a specific stockQuery for every scene: use concrete search terms that will retrieve a different natural stock photo, especially for human scenes.
Keep claims realistic; do not make medical, guaranteed, or unsupported claims.
`);

    return NextResponse.json({ success: true, storyboard });
  } catch (error) {
    console.error("Ad storyboard generation failed:", error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to create the product ad storyboard",
    }, { status: 500 });
  }
}
