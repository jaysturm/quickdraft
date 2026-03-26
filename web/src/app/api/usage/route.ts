import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const month = new Date().toISOString().slice(0, 7);
    const usage = await prisma.usage.findUnique({
      where: { userId_month: { userId: session.user.id, month } },
    });

    const totalDrafts = await prisma.draft.count({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      currentMonth: usage?.draftCount || 0,
      limit: session.user.plan === "free" ? 20 : null,
      plan: session.user.plan,
      totalDrafts,
    });
  } catch (error) {
    console.error("Usage API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
