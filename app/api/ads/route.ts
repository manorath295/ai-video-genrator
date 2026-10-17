import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { headers } from "next/headers";

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const ads = await prisma.productAd.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 12,
    });
    return NextResponse.json({ success: true, ads });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Failed to load ads" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { productName, description, audience, style, storyboard, assets } = await req.json();
    if (![productName, description, audience, style].every((value) => typeof value === "string" && value.trim()) || !storyboard || !assets) {
      return NextResponse.json({ success: false, error: "Complete ad data is required" }, { status: 400 });
    }

    const ad = await prisma.productAd.create({
      data: { productName, description, audience, style, storyboard, assets, userId: session.user.id },
    });
    return NextResponse.json({ success: true, ad });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Failed to save ad" }, { status: 500 });
  }
}
