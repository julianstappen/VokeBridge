"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

// Gunakan font bawaan react-pdf (Helvetica family sudah built-in)
const S = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    backgroundColor: "#ffffff",
    paddingTop: 48,
    paddingBottom: 56,
    paddingHorizontal: 48,
  },

  // ── COVER HEADER ──────────────────────────────────────────────
  coverBand: {
    backgroundColor: "#0a0a0a",
    marginHorizontal: -48,
    marginTop: -48,
    paddingHorizontal: 48,
    paddingTop: 36,
    paddingBottom: 28,
    marginBottom: 32,
  },
  coverEyebrow: {
    fontSize: 7,
    color: "#777",
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  coverTitle: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  coverSub: {
    fontSize: 10,
    color: "#aaa",
    letterSpacing: 0.3,
  },
  coverMetaRow: {
    flexDirection: "row",
    gap: 24,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 0.5,
    borderTopColor: "#333",
  },
  coverMetaBox: { flex: 1 },
  coverMetaLabel: { fontSize: 7, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginBottom: 3 },
  coverMetaValue: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#fff" },

  // ── SCORE BAND ────────────────────────────────────────────────
  scoreBand: {
    flexDirection: "row",
    marginBottom: 28,
    gap: 12,
  },
  scoreBig: {
    flex: 1.2,
    backgroundColor: "#0a0a0a",
    borderRadius: 6,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreBigLabel: { fontSize: 7, color: "#777", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 },
  scoreBigValue: { fontSize: 52, fontFamily: "Helvetica-Bold", color: "#ccff00", lineHeight: 1 },
  scoreBreakdownBox: {
    flex: 2,
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
    borderRadius: 6,
    padding: 16,
    gap: 10,
  },
  scoreBreakdownTitle: { fontSize: 7, color: "#aaa", letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 },
  breakdownRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakdownLabel: { fontSize: 8, color: "#444", width: 90 },
  breakdownBarBg: { flex: 1, height: 5, backgroundColor: "#f0f0f0", borderRadius: 3 },
  breakdownBarFill: { height: 5, borderRadius: 3, backgroundColor: "#0a0a0a" },
  breakdownValue: { fontSize: 8, fontFamily: "Helvetica-Bold", color: "#0a0a0a", width: 28, textAlign: "right" },

  // ── SECTION ───────────────────────────────────────────────────
  sectionWrap: { marginBottom: 24 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e5e5e5",
  },
  sectionIndex: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    color: "#bbb",
    letterSpacing: 2,
    marginRight: 10,
    textTransform: "uppercase",
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#0a0a0a",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },

  // ── VERDICT ───────────────────────────────────────────────────
  verdictBox: {
    backgroundColor: "#fafafa",
    borderLeftWidth: 3,
    borderLeftColor: "#0a0a0a",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 2,
  },
  verdictText: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#111",
    lineHeight: 1.7,
    fontStyle: "italic",
  },

  // ── MARKET METRICS ────────────────────────────────────────────
  metricsRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  metricBox: {
    flex: 1,
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
    borderRadius: 5,
    padding: 12,
  },
  metricLabel: { fontSize: 7, color: "#aaa", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 4 },
  metricValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: "#0a0a0a" },

  // ── MATCHED SKILLS ────────────────────────────────────────────
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  tag: {
    backgroundColor: "#f0fdf4",
    borderWidth: 0.5,
    borderColor: "#86efac",
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: { fontSize: 8, color: "#166534", fontFamily: "Helvetica-Bold" },

  // ── GAP SKILLS ────────────────────────────────────────────────
  skillCard: {
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
    borderRadius: 5,
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#fafafa",
  },
  skillCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 },
  skillName: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#0a0a0a", flex: 1 },
  skillBadge: {
    fontSize: 7,
    fontFamily: "Helvetica-Bold",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 0.5,
    marginLeft: 8,
  },
  skillDesc: { fontSize: 8.5, color: "#555", lineHeight: 1.6, marginTop: 2, marginBottom: 6 },
  platformRow: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  platformTag: {
    backgroundColor: "#eff6ff",
    borderWidth: 0.5,
    borderColor: "#bfdbfe",
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  platformText: { fontSize: 7, color: "#1e40af" },

  // ── BLUEPRINT ─────────────────────────────────────────────────
  blueprintPhase: {
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
    borderRadius: 5,
    marginBottom: 10,
    overflow: "hidden",
  },
  blueprintHeader: {
    backgroundColor: "#0a0a0a",
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  blueprintPhaseLabel: { fontSize: 7, fontFamily: "Helvetica-Bold", color: "#ccff00", letterSpacing: 1.5, textTransform: "uppercase" },
  blueprintEstWeeks: { fontSize: 7, color: "#888" },
  blueprintFocus: { fontSize: 9, fontFamily: "Helvetica-Bold", color: "#fff", marginTop: 1 },
  blueprintBody: { padding: 12 },
  blueprintItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 4,
    gap: 6,
  },
  blueprintBullet: { fontSize: 8, color: "#bbb", marginTop: 1 },
  blueprintItemText: { fontSize: 8.5, color: "#444", lineHeight: 1.5, flex: 1 },
  blueprintLink: { fontSize: 7.5, color: "#2563eb", marginTop: 8 },

  // ── JOB RECOMMENDATIONS ───────────────────────────────────────
  jobCard: {
    borderWidth: 0.5,
    borderColor: "#e5e5e5",
    borderRadius: 5,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  jobIndex: { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#e5e5e5", width: 28, textAlign: "center" },
  jobContent: { flex: 1 },
  jobTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", color: "#0a0a0a", marginBottom: 3 },
  jobReason: { fontSize: 8.5, color: "#555", lineHeight: 1.5, marginBottom: 5 },
  jobKeyword: { fontSize: 7.5, color: "#2563eb" },

  // ── JOB TRENDS ────────────────────────────────────────────────
  trendBox: {
    backgroundColor: "#0a0a0a",
    borderRadius: 6,
    padding: 16,
  },
  trendInsight: { fontSize: 9, color: "#ccc", lineHeight: 1.6, marginBottom: 12, fontStyle: "italic" },
  trendSubLabel: { fontSize: 7, color: "#666", letterSpacing: 2, textTransform: "uppercase", marginBottom: 5 },
  trendTagRow: { flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 10 },
  trendTag: {
    backgroundColor: "#1a1a1a",
    borderWidth: 0.5,
    borderColor: "#333",
    borderRadius: 2,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  trendTagText: { fontSize: 7.5, color: "#ccff00", fontFamily: "Helvetica-Bold" },

  // ── FOOTER ────────────────────────────────────────────────────
  pageFooter: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#e5e5e5",
    paddingTop: 8,
  },
  footerLeft: { fontSize: 7, color: "#bbb" },
  footerRight: { fontSize: 7, color: "#bbb" },
});

// ── HELPER ────────────────────────────────────────────────────────────────────
const getBadgeStyle = (importance: string) => {
  const v = importance.toLowerCase();
  if (v.includes("critical") || v.includes("kritis") || v.includes("tinggi") || v.includes("high"))
    return { borderColor: "#fca5a5", color: "#b91c1c", backgroundColor: "#fef2f2" };
  if (v.includes("medium") || v.includes("sedang"))
    return { borderColor: "#fde68a", color: "#92400e", backgroundColor: "#fffbeb" };
  return { borderColor: "#d1d5db", color: "#374151", backgroundColor: "#f9fafb" };
};

const BreakdownBar = ({ label, value }: { label: string; value: number }) => (
  <View style={S.breakdownRow}>
    <Text style={S.breakdownLabel}>{label}</Text>
    <View style={S.breakdownBarBg}>
      <View style={[S.breakdownBarFill, { width: `${Math.min(value, 100)}%` }]} />
    </View>
    <Text style={S.breakdownValue}>{value}%</Text>
  </View>
);

const SectionHeader = ({ index, title }: { index: string; title: string }) => (
  <View style={S.sectionHeader}>
    <Text style={S.sectionIndex}>{index}</Text>
    <Text style={S.sectionTitle}>{title}</Text>
  </View>
);

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export const AuditPDF = ({ data }: { data: any }) => {
  const lang = data?._selectedLang || "ID";
  const isID = lang === "ID";
  const major = data?._major || (isID ? "Jurusan Tidak Diketahui" : "Unknown Major");
  const duration = data?._duration || 8;
  const now = new Date().toLocaleDateString(isID ? "id-ID" : "en-US", {
    day: "numeric", month: "long", year: "numeric",
  });

  const score = data?.readiness_score ?? 0;
  const breakdown = data?.score_breakdown || { hard_skills: 0, soft_skills: 0, tool_familiarity: 0 };
  const verdict = data?.verdict_summary || "-";
  const market = data?.market_analytics || {};
  const matchedSkills: string[] = data?.matched_skills || [];
  const missingSkills: any[] = data?.missing_skills || [];
  const blueprint: any[] = data?.custom_blueprint || [];
  const jobs: any[] = data?.job_recommendations || [];
  const trends = data?.job_trends || null;

  const labels = {
    coverTitle: isID ? "LAPORAN AUDIT KURIKULUM" : "CURRICULUM AUDIT REPORT",
    coverSub: isID
      ? "Dibuat oleh VokeBridge AI · Powered by Google Gemini"
      : "Generated by VokeBridge AI · Powered by Google Gemini",
    majorLabel: isID ? "Jurusan" : "Major",
    durationLabel: isID ? "Durasi Plan" : "Plan Duration",
    dateLabel: isID ? "Tanggal" : "Date",
    scoreLabel: isID ? "Skor Kesiapan" : "Readiness Score",
    breakdownTitle: isID ? "Breakdown Skor" : "Score Breakdown",
    hardSkills: "Hard Skills",
    softSkills: "Soft Skills",
    toolFamiliarity: isID ? "Penguasaan Tools" : "Tool Familiarity",
    s1: isID ? "01 · EVALUASI REKRUTER" : "01 · RECRUITER VERDICT",
    s2: isID ? "02 · METRIK PASAR 2026" : "02 · 2026 MARKET METRICS",
    salary: isID ? "Estimasi Gaji" : "Est. Salary",
    demand: isID ? "Permintaan" : "Demand",
    competition: isID ? "Persaingan" : "Competition",
    s3: isID ? "03 · SKILL YANG SUDAH MATCH" : "03 · SKILLS ALREADY MATCHED",
    s4: isID ? "04 · GAP KOMPETENSI" : "04 · COMPETENCY GAPS",
    s5: isID ? "05 · LEARNING ROADMAP PERSONAL" : "05 · PERSONAL LEARNING ROADMAP",
    s6: isID ? "06 · RADAR LOWONGAN KERJA" : "06 · JOB RECOMMENDATIONS",
    s7: isID ? "07 · TREN PASAR REAL-TIME" : "07 · REAL-TIME MARKET TRENDS",
    trendInsight: isID ? "Market Insight" : "Market Insight",
    trendingSkills: isID ? "Skill Trending" : "Trending Skills",
    hotRoles: isID ? "Role Populer" : "Hot Roles",
    trendPowered: "Powered by Google Search Grounding",
    linkedinSearch: isID ? "Cari di LinkedIn:" : "Search LinkedIn:",
    footerLeft: "VokeBridge — AI Career Readiness Platform",
    footerRight: isID ? "Dibuat oleh Google Gemini API" : "Generated by Google Gemini API",
    weeks: isID ? "Minggu" : "Weeks",
    openGuide: isID ? "Panduan:" : "Guide:",
    noGap: isID ? "Tidak ada gap yang terdeteksi." : "No gaps detected.",
  };

  return (
    <Document
      title={`VokeBridge Audit — ${major}`}
      author="VokeBridge AI"
      subject="Curriculum Gap Audit Report"
    >
      {/* ── PAGE 1: COVER + SCORE + VERDICT + MARKET ── */}
      <Page size="A4" style={S.page}>
        {/* Cover Band */}
        <View style={S.coverBand}>
          <Text style={S.coverEyebrow}>VokeBridge · Curriculum Gap Audit</Text>
          <Text style={S.coverTitle}>{labels.coverTitle}</Text>
          <Text style={S.coverSub}>{labels.coverSub}</Text>
          <View style={S.coverMetaRow}>
            <View style={S.coverMetaBox}>
              <Text style={S.coverMetaLabel}>{labels.majorLabel}</Text>
              <Text style={S.coverMetaValue}>{major}</Text>
            </View>
            <View style={S.coverMetaBox}>
              <Text style={S.coverMetaLabel}>{labels.durationLabel}</Text>
              <Text style={S.coverMetaValue}>{duration} {labels.weeks}</Text>
            </View>
            <View style={S.coverMetaBox}>
              <Text style={S.coverMetaLabel}>{labels.dateLabel}</Text>
              <Text style={S.coverMetaValue}>{now}</Text>
            </View>
          </View>
        </View>

        {/* Score + Breakdown */}
        <View style={S.scoreBand}>
          <View style={S.scoreBig}>
            <Text style={S.scoreBigLabel}>{labels.scoreLabel}</Text>
            <Text style={S.scoreBigValue}>{score}%</Text>
          </View>
          <View style={S.scoreBreakdownBox}>
            <Text style={S.scoreBreakdownTitle}>{labels.breakdownTitle}</Text>
            <BreakdownBar label={labels.hardSkills} value={breakdown.hard_skills} />
            <BreakdownBar label={labels.softSkills} value={breakdown.soft_skills} />
            <BreakdownBar label={labels.toolFamiliarity} value={breakdown.tool_familiarity} />
          </View>
        </View>

        {/* Section 1: Verdict */}
        <View style={S.sectionWrap}>
          <SectionHeader index="01" title={labels.s1} />
          <View style={S.verdictBox}>
            <Text style={S.verdictText}>&ldquo;{verdict}&rdquo;</Text>
          </View>
        </View>

        {/* Section 2: Market Metrics */}
        <View style={S.sectionWrap}>
          <SectionHeader index="02" title={labels.s2} />
          <View style={S.metricsRow}>
            {[
              { label: labels.salary, value: market.average_salary_est },
              { label: labels.demand, value: market.market_demand },
              { label: labels.competition, value: market.competition_level },
            ].map(({ label, value }) => (
              <View key={label} style={S.metricBox}>
                <Text style={S.metricLabel}>{label}</Text>
                <Text style={S.metricValue}>{value || "-"}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Section 3: Matched Skills */}
        {matchedSkills.length > 0 && (
          <View style={S.sectionWrap}>
            <SectionHeader index="03" title={labels.s3} />
            <View style={S.tagRow}>
              {matchedSkills.map((skill, i) => (
                <View key={i} style={S.tag}>
                  <Text style={S.tagText}>✓ {skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={S.pageFooter}>
          <Text style={S.footerLeft}>{labels.footerLeft}</Text>
          <Text style={S.footerRight}>{labels.footerRight}</Text>
        </View>
      </Page>

      {/* ── PAGE 2: GAP SKILLS + BLUEPRINT ── */}
      <Page size="A4" style={S.page}>
        {/* Section 4: Missing Skills */}
        <View style={S.sectionWrap}>
          <SectionHeader index="04" title={labels.s4} />
          {missingSkills.length === 0 ? (
            <Text style={{ fontSize: 9, color: "#aaa" }}>{labels.noGap}</Text>
          ) : (
            missingSkills.map((skill, i) => {
              const badge = getBadgeStyle(skill.importance || "");
              return (
                <View key={i} style={S.skillCard}>
                  <View style={S.skillCardHeader}>
                    <Text style={S.skillName}>{skill.skill_name}</Text>
                    <View style={[S.skillBadge, { borderColor: badge.borderColor, backgroundColor: badge.backgroundColor }]}>
                      <Text style={{ fontSize: 7, fontFamily: "Helvetica-Bold", color: badge.color }}>
                        {skill.importance}
                      </Text>
                    </View>
                  </View>
                  <Text style={S.skillDesc}>{skill.why_it_matters}</Text>
                  {skill.recommended_platforms?.length > 0 && (
                    <View style={S.platformRow}>
                      {skill.recommended_platforms.map((p: any, pi: number) => (
                        <View key={pi} style={S.platformTag}>
                          <Text style={S.platformText}>{p.platform_name}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>

        {/* Section 5: Blueprint */}
        <View style={S.sectionWrap}>
          <SectionHeader index="05" title={labels.s5} />
          {blueprint.map((phase, i) => (
            <View key={i} style={S.blueprintPhase}>
              <View style={S.blueprintHeader}>
                <View>
                  <Text style={S.blueprintPhaseLabel}>{phase.phase}</Text>
                  <Text style={S.blueprintFocus}>{phase.focus}</Text>
                </View>
                {phase.estimated_weeks && (
                  <Text style={S.blueprintEstWeeks}>{phase.estimated_weeks}</Text>
                )}
              </View>
              <View style={S.blueprintBody}>
                {phase.action_items?.map((item: string, ai: number) => (
                  <View key={ai} style={S.blueprintItem}>
                    <Text style={S.blueprintBullet}>•</Text>
                    <Text style={S.blueprintItemText}>{item}</Text>
                  </View>
                ))}
                {phase.resource_link && (
                  <Text style={S.blueprintLink}>{labels.openGuide} {phase.resource_link}</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        <View style={S.pageFooter}>
          <Text style={S.footerLeft}>{labels.footerLeft}</Text>
          <Text style={S.footerRight}>{labels.footerRight}</Text>
        </View>
      </Page>

      {/* ── PAGE 3: JOB RADAR + TRENDS ── */}
      <Page size="A4" style={S.page}>
        {/* Section 6: Job Recommendations */}
        <View style={S.sectionWrap}>
          <SectionHeader index="06" title={labels.s6} />
          {jobs.map((job, i) => (
            <View key={i} style={S.jobCard}>
              <Text style={S.jobIndex}>{String(i + 1).padStart(2, "0")}</Text>
              <View style={S.jobContent}>
                <Text style={S.jobTitle}>{job.role_title}</Text>
                <Text style={S.jobReason}>{job.match_reason}</Text>
                <Text style={S.jobKeyword}>{labels.linkedinSearch} "{job.linkedin_keyword}"</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Section 7: Job Trends (kondisional) */}
        {trends && (
          <View style={S.sectionWrap}>
            <SectionHeader index="07" title={labels.s7} />
            <View style={S.trendBox}>
              <Text style={[S.trendSubLabel, { color: "#666", marginBottom: 4 }]}>
                {labels.trendPowered}
              </Text>
              {trends.market_insight && (
                <Text style={S.trendInsight}>&ldquo;{trends.market_insight}&rdquo;</Text>
              )}
              {trends.trending_skills?.length > 0 && (
                <>
                  <Text style={S.trendSubLabel}>{labels.trendingSkills}</Text>
                  <View style={S.trendTagRow}>
                    {trends.trending_skills.map((s: string, i: number) => (
                      <View key={i} style={S.trendTag}>
                        <Text style={S.trendTagText}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
              {trends.hot_roles?.length > 0 && (
                <>
                  <Text style={S.trendSubLabel}>{labels.hotRoles}</Text>
                  <View style={S.trendTagRow}>
                    {trends.hot_roles.map((r: string, i: number) => (
                      <View key={i} style={[S.trendTag, { borderColor: "#555" }]}>
                        <Text style={[S.trendTagText, { color: "#ccc" }]}>{r}</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </View>
          </View>
        )}

        <View style={S.pageFooter}>
          <Text style={S.footerLeft}>{labels.footerLeft}</Text>
          <Text style={S.footerRight}>{labels.footerRight}</Text>
        </View>
      </Page>
    </Document>
  );
};
