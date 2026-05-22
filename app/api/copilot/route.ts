import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const maxDuration = 30;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Simple rate limit
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "anonymous";
    const now = Date.now();
    const userLimit = rateLimitMap.get(ip) || { count: 0, lastReset: now };
    if (now - userLimit.lastReset > 60_000) { userLimit.count = 0; userLimit.lastReset = now; }
    if (userLimit.count >= 20) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }
    userLimit.count++;
    rateLimitMap.set(ip, userLimit);

    const { message, auditContext, history, lang } = await request.json();

    if (!message || !auditContext) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    const isID = lang !== "EN";

    // Serialize audit context sebagai string terstruktur
    const ctxStr = `
AUDIT CONTEXT FOR THIS USER:
- Major/Jurusan: ${auditContext._major || "Unknown"}
- Readiness Score: ${auditContext.readiness_score}%
- Score Breakdown: Hard Skills ${auditContext.score_breakdown?.hard_skills}%, Soft Skills ${auditContext.score_breakdown?.soft_skills}%, Tool Familiarity ${auditContext.score_breakdown?.tool_familiarity}%
- Recruiter Verdict: "${auditContext.verdict_summary}"
- Missing Skills: ${auditContext.missing_skills?.map((s: any) => `${s.skill_name} (${s.importance})`).join(", ")}
- Matched Skills: ${auditContext.matched_skills?.join(", ") || "None"}
- Market: Salary Est. ${auditContext.market_analytics?.average_salary_est}, Demand: ${auditContext.market_analytics?.market_demand}, Competition: ${auditContext.market_analytics?.competition_level}
- Learning Plan Duration: ${auditContext._duration} weeks
- Blueprint Phases: ${auditContext.custom_blueprint?.map((p: any) => p.phase + ": " + p.focus).join(" | ")}
- Job Recommendations: ${auditContext.job_recommendations?.map((j: any) => j.role_title).join(", ")}
${auditContext.job_trends ? `- Real-time Market Trends: Trending skills: ${auditContext.job_trends.trending_skills?.join(", ")}. Hot roles: ${auditContext.job_trends.hot_roles?.join(", ")}. Insight: ${auditContext.job_trends.market_insight}` : ""}
    `.trim();

    // Build conversation history untuk multi-turn
    const conversationHistory = (history || []).map((h: any) => ({
      role: h.role as "user" | "model",
      parts: [{ text: h.text }],
    }));

    // Tambah pesan user terbaru
    const allContents = [
      ...conversationHistory,
      { role: "user" as const, parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: allContents,
      config: {
        systemInstruction: `You are the VokeBridge AI Copilot — a senior tech career advisor and Indonesian vocational education expert.

You have access to the complete audit results of the user. Your role is to help them understand their audit results deeper, research learning resources, explore career paths, and plan their skill development.

${ctxStr}

RULES:
1. Always reference the user's specific audit data when relevant (their score, specific missing skills, etc.)
2. Be actionable — give concrete next steps, resource links, learning paths
3. Be encouraging but realistic — don't sugarcoat gaps, but frame them as opportunities
4. For Indonesian market: mention local platforms (Dicoding, Glints, Kalibrr, Jobstreet ID, Binar Academy, Hacktiv8) alongside global ones
5. Answer in ${isID ? "Bahasa Indonesia" : "English"} — match the user's language
6. Keep responses concise but substantive (3-5 short paragraphs max)
7. Never make up skills or data — only reference what's in the audit context
8. If asked about something outside career/skills/learning — politely redirect back to audit context`,
        temperature: 0.7,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");

    return NextResponse.json({ reply: text });
  } catch (error: any) {
    console.error("Copilot error:", error);
    return NextResponse.json(
      { error: "Copilot error", details: error.message },
      { status: 500 }
    );
  }
}
