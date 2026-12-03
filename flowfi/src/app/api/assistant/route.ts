import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { rateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";
import { buildFinancialContext } from "@/lib/ai/context";
import { ASSISTANT_SYSTEM_PROMPT } from "@/lib/ai/prompt";
import { generateReply, isConfigured, type ChatMessage } from "@/lib/ai/provider";
import { buildFallbackReply } from "@/lib/ai/fallback";
import { stripMarkdownFormatting } from "@/lib/ai/format";
import { consumeQuota, recordTokens, dailyLimit } from "@/lib/ai/quota";

async function getOrCreateConversation(userId: string, conversationId?: string) {
  if (conversationId) {
    const existing = await prisma.aiConversation.findFirst({
      where: { id: conversationId, userId },
    });
    if (existing) return existing;
  }

  return prisma.aiConversation.create({
    data: { userId, title: "Money assistant" },
  });
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const preferences = await prisma.userPreference.findUnique({
      where: { userId: session.user.id },
      select: { aiEnabled: true },
    });

    const conversation = await prisma.aiConversation.findFirst({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          take: 50,
          select: { id: true, role: true, content: true, createdAt: true },
        },
      },
    });

    return NextResponse.json({
      aiEnabled: preferences?.aiEnabled ?? true,
      configured: isConfigured(),
      dailyLimit: dailyLimit(),
      conversationId: conversation?.id || null,
      messages:
        conversation?.messages.map((entry) => ({
          ...entry,
          content: stripMarkdownFormatting(entry.content),
        })) || [],
    });
  } catch (error) {
    console.error("Error fetching assistant:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const preferences = await prisma.userPreference.findUnique({
      where: { userId },
      select: { aiEnabled: true },
    });
    if (preferences && !preferences.aiEnabled) {
      return NextResponse.json(
        { error: "The AI assistant is disabled. Enable it in Profile preferences." },
        { status: 403 }
      );
    }

    const limited = rateLimit(`assistant:${userId}`, 20, 60 * 60 * 1000);
    if (!limited.ok) {
      return rateLimitResponse(limited.retryAfter);
    }

    const quota = await consumeQuota(userId);
    if (!quota.ok) {
      return NextResponse.json(
        {
          error: `Daily assistant limit reached (${quota.limit} requests). Try again tomorrow.`,
          used: quota.used,
          limit: quota.limit,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const message = sanitizeText(body.message, 2000);
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const conversation = await getOrCreateConversation(
      userId,
      typeof body.conversationId === "string" ? body.conversationId : undefined
    );

    await prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: "user", content: message },
    });

    const history = await prisma.aiMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "asc" },
      take: 20,
      select: { role: true, content: true },
    });

    const context = await buildFinancialContext(userId);
    const chatMessages: ChatMessage[] = [
      { role: "system", content: ASSISTANT_SYSTEM_PROMPT },
      {
        role: "system",
        content: `Financial context (JSON):\n${context}`,
      },
      ...history
        .filter((entry) => entry.role === "user" || entry.role === "assistant")
        .map((entry) => ({
          role: entry.role as "user" | "assistant",
          content: stripMarkdownFormatting(entry.content),
        })),
    ];

    const result = await generateReply(chatMessages);
    const fallback = !result;
    const reply = stripMarkdownFormatting(
      result?.text || buildFallbackReply(context)
    );

    await prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: "assistant", content: reply },
    });

    if (result?.tokens) {
      await recordTokens(userId, result.tokens);
    }

    await prisma.aiConversation.update({
      where: { id: conversation.id },
      data: {
        updatedAt: new Date(),
        title: conversation.title || message.slice(0, 60),
      },
    });

    return NextResponse.json({
      conversationId: conversation.id,
      reply,
      fallback,
      quota: { used: quota.used, limit: quota.limit },
    });
  } catch (error) {
    console.error("Error in assistant:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
