export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ProviderResult {
  text: string;
  tokens: number;
}

export function isConfigured(): boolean {
  return Boolean(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
}

export async function generateReply(
  messages: ChatMessage[]
): Promise<ProviderResult | null> {
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(
    /\/$/,
    ""
  );
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const maxTokens = Math.min(
    Math.max(Number(process.env.AI_MAX_OUTPUT_TOKENS) || 700, 128),
    2000
  );

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.3,
        max_tokens: maxTokens,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      console.error("AI provider error:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== "string" || !text.trim()) return null;

    return {
      text: text.trim(),
      tokens: Number(data?.usage?.total_tokens) || 0,
    };
  } catch (error) {
    console.error("AI provider request failed:", error);
    return null;
  }
}
