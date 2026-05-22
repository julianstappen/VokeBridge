import { NextResponse } from "next/server";

export const maxDuration = 30;

// Google Docs API — membuat dokumen baru dengan format elegan dan terstruktur
export async function POST(request: Request) {
  try {
    const { auditData, accessToken } = await request.json();

    if (!accessToken || !auditData) {
      return NextResponse.json({ error: "Missing accessToken or auditData" }, { status: 400 });
    }

    const isID = auditData._selectedLang !== "EN";
    const major = auditData._major || "Unknown";
    const now = new Date().toLocaleDateString(isID ? "id-ID" : "en-US", {
      day: "numeric", month: "long", year: "numeric",
    });
    const score = auditData.readiness_score ?? 0;
    const breakdown = auditData.score_breakdown || {};
    const market = auditData.market_analytics || {};
    const missing: any[] = auditData.missing_skills || [];
    const matched: string[] = auditData.matched_skills || [];
    const blueprint: any[] = auditData.custom_blueprint || [];
    const jobs: any[] = auditData.job_recommendations || [];
    const trends = auditData.job_trends || null;

    // ── STEP 1: Buat dokumen kosong dulu ──────────────────────────────────
    const createRes = await fetch("https://docs.googleapis.com/v1/documents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: `VokeBridge Audit — ${major} — ${now}`,
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.json();
      throw new Error(`Failed to create doc: ${JSON.stringify(err)}`);
    }

    const doc = await createRes.json();
    const docId: string = doc.documentId;

    // ── STEP 2: Build requests array (batchUpdate) ────────────────────────
    // Google Docs API: insertText dari index 1, setiap insert geser index
    // Kita build dari BAWAH ke ATAS supaya index tidak bergeser saat insert

    type GDocRequest = any;
    const requests: GDocRequest[] = [];

    // Helper: tambah teks ke requests (akan di-reverse nanti)
    // Kita simpan sebagai array of "segments" dulu, lalu convert
    type Segment = {
      text: string;
      style?: "TITLE" | "HEADING_1" | "HEADING_2" | "HEADING_3" | "NORMAL_TEXT";
      bold?: boolean;
      italic?: boolean;
      fontSize?: number;
      color?: { red: number; green: number; blue: number };
      bgColor?: { red: number; green: number; blue: number };
    };

    const segments: Segment[] = [];

    const add = (text: string, style?: Segment["style"], opts: Partial<Segment> = {}) => {
      segments.push({ text, style, ...opts });
    };

    const addLine = (text: string, style?: Segment["style"], opts: Partial<Segment> = {}) => {
      segments.push({ text: text + "\n", style, ...opts });
    };

    // ── DOCUMENT CONTENT ──────────────────────────────────────────────────

    // Cover
    addLine("VokeBridge", "TITLE", { bold: true });
    addLine(isID ? "LAPORAN AUDIT KURIKULUM" : "CURRICULUM AUDIT REPORT", "HEADING_1");
    addLine(`${isID ? "Jurusan" : "Major"}: ${major}  |  ${isID ? "Tanggal" : "Date"}: ${now}  |  ${isID ? "Durasi Plan" : "Plan Duration"}: ${auditData._duration || 8} ${isID ? "Minggu" : "Weeks"}`);
    addLine("Powered by Google Gemini AI · VokeBridge Career Readiness Platform", undefined, { italic: true, color: { red: 0.5, green: 0.5, blue: 0.5 } });
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    addLine("");

    // Section 1: Skor
    addLine(isID ? "1. SKOR KESIAPAN KERJA" : "1. READINESS SCORE", "HEADING_1");
    addLine(`${isID ? "Skor Keseluruhan" : "Overall Score"}: ${score}%`, undefined, { bold: true, fontSize: 14 });
    addLine("");
    addLine(isID ? "Breakdown Skor:" : "Score Breakdown:", undefined, { bold: true });
    addLine(`  • Hard Skills: ${breakdown.hard_skills ?? 0}%`);
    addLine(`  • Soft Skills: ${breakdown.soft_skills ?? 0}%`);
    addLine(`  • ${isID ? "Penguasaan Tools" : "Tool Familiarity"}: ${breakdown.tool_familiarity ?? 0}%`);
    addLine("");

    // Section 2: Verdict
    addLine(isID ? "2. EVALUASI REKRUTER" : "2. RECRUITER VERDICT", "HEADING_1");
    addLine(`"${auditData.verdict_summary || "-"}"`, undefined, { italic: true, bold: true });
    addLine("");

    // Section 3: Market Metrics
    addLine(isID ? "3. METRIK PASAR 2026" : "3. 2026 MARKET METRICS", "HEADING_1");
    addLine(`${isID ? "Estimasi Gaji" : "Salary Estimate"}: ${market.average_salary_est || "-"}`, undefined, { bold: true });
    addLine(`${isID ? "Permintaan Pasar" : "Market Demand"}: ${market.market_demand || "-"}`);
    addLine(`${isID ? "Tingkat Persaingan" : "Competition Level"}: ${market.competition_level || "-"}`);
    addLine("");

    // Section 4: Matched Skills
    if (matched.length > 0) {
      addLine(isID ? "4. SKILL YANG SUDAH MATCH ✓" : "4. SKILLS ALREADY MATCHED ✓", "HEADING_1");
      matched.forEach((skill) => addLine(`  ✓ ${skill}`));
      addLine("");
    }

    // Section 5: Gap Skills
    addLine(isID ? "5. GAP KOMPETENSI — SKILL YANG PERLU DIPELAJARI" : "5. COMPETENCY GAPS — SKILLS TO LEARN", "HEADING_1");
    if (missing.length === 0) {
      addLine(isID ? "Tidak ada gap yang terdeteksi." : "No gaps detected.");
    } else {
      missing.forEach((skill, i) => {
        addLine(`${i + 1}. ${skill.skill_name}  [${skill.importance}]`, "HEADING_2");
        addLine(`${isID ? "Mengapa penting" : "Why it matters"}: ${skill.why_it_matters}`);
        if (skill.recommended_platforms?.length > 0) {
          addLine(isID ? "Platform Belajar:" : "Learning Platforms:", undefined, { bold: true });
          skill.recommended_platforms.forEach((p: any) => addLine(`  → ${p.platform_name}: ${p.url}`));
        }
        addLine("");
      });
    }

    // Section 6: Blueprint
    addLine(isID ? "6. LEARNING ROADMAP PERSONAL" : "6. PERSONAL LEARNING ROADMAP", "HEADING_1");
    blueprint.forEach((phase, i) => {
      addLine(`${isID ? "Fase" : "Phase"} ${i + 1}: ${phase.phase} — ${phase.focus}`, "HEADING_2");
      if (phase.estimated_weeks) addLine(`${isID ? "Estimasi" : "Estimate"}: ${phase.estimated_weeks}`, undefined, { italic: true });
      addLine(isID ? "Action Items:" : "Action Items:", undefined, { bold: true });
      phase.action_items?.forEach((item: string) => addLine(`  • ${item}`));
      if (phase.resource_link) addLine(`${isID ? "Panduan" : "Guide"}: ${phase.resource_link}`, undefined, { color: { red: 0.1, green: 0.3, blue: 0.9 } });
      addLine("");
    });

    // Section 7: Job Recommendations
    addLine(isID ? "7. RADAR LOWONGAN KERJA" : "7. JOB RECOMMENDATIONS", "HEADING_1");
    jobs.forEach((job, i) => {
      addLine(`${i + 1}. ${job.role_title}`, "HEADING_2");
      addLine(job.match_reason);
      addLine(`${isID ? "Cari di LinkedIn" : "LinkedIn Search"}: "${job.linkedin_keyword}"`);
      addLine("");
    });

    // Section 8: Trends (kondisional)
    if (trends) {
      addLine(isID ? "8. TREN PASAR REAL-TIME" : "8. REAL-TIME MARKET TRENDS", "HEADING_1");
      addLine("Powered by Google Search Grounding", undefined, { italic: true, color: { red: 0.5, green: 0.5, blue: 0.5 } });
      if (trends.market_insight) addLine(`"${trends.market_insight}"`, undefined, { italic: true });
      if (trends.trending_skills?.length > 0) {
        addLine(isID ? "Skill Trending:" : "Trending Skills:", undefined, { bold: true });
        addLine(trends.trending_skills.join("  •  "));
      }
      if (trends.hot_roles?.length > 0) {
        addLine(isID ? "Role Populer:" : "Hot Roles:", undefined, { bold: true });
        addLine(trends.hot_roles.join("  •  "));
      }
      addLine("");
    }

    // Footer
    addLine("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    addLine(isID ? "Dokumen ini dibuat secara otomatis oleh VokeBridge AI · Powered by Google Gemini API" : "This document was auto-generated by VokeBridge AI · Powered by Google Gemini API", undefined, { italic: true, color: { red: 0.6, green: 0.6, blue: 0.6 } });

    // ── STEP 3: Convert segments → batchUpdate requests ───────────────────
    // Kita insert dari belakang ke depan supaya index konsisten
    // Tapi lebih simpel: insert semua sebagai satu blok teks dulu,
    // lalu apply formatting per range

    // Build full text dulu untuk menghitung index
    let fullText = "";
    const segmentRanges: Array<{ start: number; end: number; seg: Segment }> = [];

    for (const seg of segments) {
      const start = fullText.length + 1; // +1 karena doc starts at index 1
      fullText += seg.text;
      const end = fullText.length + 1;
      segmentRanges.push({ start, end, seg });
    }

    // Insert semua teks sekaligus di index 1
    const insertRequests: GDocRequest[] = [
      {
        insertText: {
          location: { index: 1 },
          text: fullText,
        },
      },
    ];

    // Apply paragraph styles
    const styleRequests: GDocRequest[] = segmentRanges
      .filter((r) => r.seg.style)
      .map((r) => ({
        updateParagraphStyle: {
          range: { startIndex: r.start, endIndex: r.end },
          paragraphStyle: { namedStyleType: r.seg.style },
          fields: "namedStyleType",
        },
      }));

    // Apply text formatting (bold, italic, color, fontSize)
    const textStyleRequests: GDocRequest[] = segmentRanges
      .filter((r) => r.seg.bold || r.seg.italic || r.seg.color || r.seg.fontSize || r.seg.bgColor)
      .map((r) => {
        const textStyle: any = {};
        const fields: string[] = [];
        if (r.seg.bold) { textStyle.bold = true; fields.push("bold"); }
        if (r.seg.italic) { textStyle.italic = true; fields.push("italic"); }
        if (r.seg.fontSize) { textStyle.fontSize = { magnitude: r.seg.fontSize, unit: "PT" }; fields.push("fontSize"); }
        if (r.seg.color) {
          textStyle.foregroundColor = { color: { rgbColor: r.seg.color } };
          fields.push("foregroundColor");
        }
        return {
          updateTextStyle: {
            range: { startIndex: r.start, endIndex: r.end - 1 },
            textStyle,
            fields: fields.join(","),
          },
        };
      });

    // ── STEP 4: Execute batchUpdate ───────────────────────────────────────
    const allRequests = [...insertRequests, ...styleRequests, ...textStyleRequests];

    const updateRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${docId}:batchUpdate`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requests: allRequests }),
      }
    );

    if (!updateRes.ok) {
      const err = await updateRes.json();
      throw new Error(`batchUpdate failed: ${JSON.stringify(err)}`);
    }

    const docUrl = `https://docs.google.com/document/d/${docId}/edit`;
    return NextResponse.json({ url: docUrl, docId });
  } catch (error: any) {
    console.error("Google Docs export error:", error);
    return NextResponse.json(
      { error: "Failed to export to Google Docs", details: error.message },
      { status: 500 }
    );
  }
}
