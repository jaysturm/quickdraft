import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const DraftSchema = z.object({
  selectedText: z.string().min(1).max(5000),
  pageContext: z
    .object({
      title: z.string().optional(),
      url: z.string().optional(),
      metaDescription: z.string().optional(),
      nearbyText: z.string().optional(),
      pageType: z.string().optional(),
    })
    .optional(),
  tone: z
    .enum(["professional", "friendly", "direct", "persuasive"])
    .default("professional"),
});

const FREE_LIMIT = 20;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { selectedText, pageContext, tone } = DraftSchema.parse(body);

    let userId: string | null = null;
    let userPlan = "free";
    let userName = "";
    let userCompany = "";

    if (session?.user?.id) {
      userId = session.user.id;
      userPlan = session.user.plan || "free";

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { name: true, company: true, defaultTone: true },
      });

      if (user) {
        userName = user.name || "";
        userCompany = user.company || "";
      }
    }

    // Check usage limits for free tier
    if (userId && userPlan === "free") {
      const month = new Date().toISOString().slice(0, 7); // "2026-03"
      const usage = await prisma.usage.findUnique({
        where: { userId_month: { userId, month } },
      });

      if (usage && usage.draftCount >= FREE_LIMIT) {
        return NextResponse.json(
          {
            error: "Free tier limit reached. Upgrade to Pro for unlimited drafts.",
            code: "FREE_LIMIT_REACHED",
          },
          { status: 402 }
        );
      }
    } else if (!userId) {
      // Anonymous: check IP-based limiting or just proceed with a stricter limit
      // For now, allow anonymous with free limit tracked separately
    }

    // Select model based on plan
    const model =
      userPlan === "pro" || userPlan === "team"
        ? "claude-sonnet-4-6"
        : "claude-haiku-4-5-20251001";

    // Build prompt
    const senderInfo = [
      userName,
      userCompany ? `at ${userCompany}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const systemPrompt = `You are an expert email writer who crafts concise, professional emails that sound natural and human. Never sound robotic or generic. Always return valid JSON only, with no markdown formatting.`;

    const userPrompt = `Write a ${tone} email based on this context:
- Source page: ${pageContext?.title || "Unknown"} (${pageContext?.url || ""})
- Page type: ${pageContext?.pageType || "generic"}
- Selected text: ${selectedText}
- Additional context: ${pageContext?.nearbyText || ""}
${senderInfo ? `- Sender: ${senderInfo}` : ""}

Return JSON with exactly this format:
{"subject": "Email subject line here", "body": "Email body here, no subject line"}

Keep the email under 150 words unless context requires more. Sound human and genuine.`;

    // Call Anthropic API directly via fetch
    const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!anthropicResponse.ok) {
      const err = await anthropicResponse.json().catch(() => ({}));
      console.error("Anthropic API error:", err);
      return NextResponse.json(
        { error: "AI service error. Please try again." },
        { status: 500 }
      );
    }

    const anthropicData = await anthropicResponse.json();
    const rawContent = anthropicData.content?.[0]?.text || "";

    // Parse JSON response
    let subject = "";
    let draftBody = "";

    try {
      // Extract JSON from response (handle potential markdown code blocks)
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        subject = parsed.subject || "";
        draftBody = parsed.body || "";
      } else {
        draftBody = rawContent;
      }
    } catch {
      draftBody = rawContent;
    }

    // Update usage and save draft
    let usageCount = 0;
    if (userId) {
      const month = new Date().toISOString().slice(0, 7);

      const usage = await prisma.usage.upsert({
        where: { userId_month: { userId, month } },
        update: { draftCount: { increment: 1 } },
        create: { userId, month, draftCount: 1 },
      });
      usageCount = usage.draftCount;

      await prisma.draft.create({
        data: {
          userId,
          pageUrl: pageContext?.url || null,
          pageTitle: pageContext?.title || null,
          selectedText,
          generatedDraft: draftBody,
          subject,
          tone,
        },
      });
    }

    return NextResponse.json({
      subject,
      draft: draftBody,
      usage: {
        count: usageCount,
        limit: userPlan === "free" ? FREE_LIMIT : null,
        plan: userPlan,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    console.error("Draft API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
