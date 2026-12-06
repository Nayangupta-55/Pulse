import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FALLBACK = (goal: string) => [
  `Define what "done" means for: ${goal}`,
  "Break it into three smaller tasks",
  "Block time on your calendar for the first task",
  "Review progress at the end of the week",
];

export async function POST(req: Request) {
  let goal = "";
  try {
    const body = (await req.json()) as { goal?: unknown };
    goal = typeof body.goal === "string" ? body.goal.trim().slice(0, 200) : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!goal) return NextResponse.json({ error: "Enter a goal first." }, { status: 400 });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    // Works without a key so the deployed demo never breaks.
    return NextResponse.json({ steps: FALLBACK(goal), source: "fallback" });
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || "claude-haiku-5-5",
        max_tokens: 400,
        system:
          "You turn a goal into 4 to 6 short, concrete action steps. Reply with ONLY a JSON array of strings, no prose, no markdown.",
        messages: [{ role: "user", content: goal }],
      }),
    });
    if (!res.ok) throw new Error(`AI provider returned ${res.status}`);
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = data.content?.find((c) => c.type === "text")?.text ?? "[]";
    const parsed: unknown = JSON.parse(text.replace(/```json|```/g, "").trim());
    const steps = Array.isArray(parsed)
      ? parsed.filter((s): s is string => typeof s === "string").slice(0, 6)
      : [];
    if (!steps.length) throw new Error("Empty AI response");
    return NextResponse.json({ steps, source: "ai" });
  } catch (err) {
    console.error("suggest failed:", err instanceof Error ? err.message : err);
    return NextResponse.json({ steps: FALLBACK(goal), source: "fallback" });
  }
}
