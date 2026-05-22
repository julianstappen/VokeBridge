"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { AuditPDF } from "./ReportPDF";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { gsap } from "gsap";
import {
  AlertCircle, CheckCircle2, RefreshCw, TrendingUp, DollarSign, Layers,
  ExternalLink, Briefcase, Search, Bot, Send, History, Share2,
  FileText, Zap, Target, Clock, ChevronDown, ChevronUp, X,
  BookOpen, Loader2, Download,
} from "lucide-react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip,
} from "recharts";
import { saveAuditToHistory, getAuditHistory, deleteAuditFromHistory, formatRelativeTime, getScoreCategory, type AuditHistoryEntry } from "@/lib/auditHistory";

// ── SPOTLIGHT CARD ────────────────────────────────────────────────────────────
const SpotlightCard = ({ children, className, isDark = false }: {
  children: React.ReactNode; className?: string; isDark?: boolean;
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };
  const spotlightColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.03)";
  return (
    <div ref={divRef} onMouseMove={handleMouseMove} onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg ${className}`}>
      <div className="pointer-events-none absolute -inset-px transition-opacity duration-300 z-0"
        style={{ opacity, background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 40%)` }} />
      <div className="relative z-10 h-full w-full flex flex-col">{children}</div>
    </div>
  );
};

// ── TYPES ─────────────────────────────────────────────────────────────────────
interface MissingSkill { skill_name: string; importance: string; why_it_matters: string; recommended_platforms: { platform_name: string; url: string }[]; }
interface BlueprintPhase { phase: string; focus: string; estimated_weeks: string; action_items: string[]; resource_link: string; }
interface JobRec { role_title: string; match_reason: string; linkedin_keyword: string; }
interface JobTrends { trending_skills: string[]; hot_roles: string[]; market_insight: string; }
interface AuditData {
  readiness_score: number;
  verdict_summary: string;
  score_breakdown: { hard_skills: number; soft_skills: number; tool_familiarity: number };
  market_analytics: { average_salary_est: string; market_demand: string; competition_level: string };
  missing_skills: MissingSkill[];
  matched_skills: string[];
  custom_blueprint: BlueprintPhase[];
  job_recommendations: JobRec[];
  job_trends: JobTrends | null;
  _selectedLang?: "ID" | "EN";
  _major?: string;
  _duration?: number;
}
interface BentoGridProps { data: AuditData; onReset: () => void; }
interface CopilotMessage { role: "user" | "model"; text: string; }

// ── RADAR DATA BUILDER ────────────────────────────────────────────────────────
function buildRadarData(data: AuditData) {
  const bd = data.score_breakdown || { hard_skills: 0, soft_skills: 0, tool_familiarity: 0 };
  const missingCount = data.missing_skills?.length || 0;
  const matchedCount = data.matched_skills?.length || 0;
  const totalSkills = missingCount + matchedCount || 1;
  const skillCoverage = Math.round((matchedCount / totalSkills) * 100);

  // Hitung gap severity: rata-rata berdasarkan importance level
  const gapSeverityScore = (() => {
    if (!data.missing_skills?.length) return 100;
    const weights: Record<string, number> = {
      critical: 0, kritis: 0, tinggi: 10, high: 10,
      medium: 40, sedang: 40,
      low: 70, rendah: 70,
    };
    const avg = data.missing_skills.reduce((acc, s) => {
      const key = Object.keys(weights).find((k) => s.importance.toLowerCase().includes(k));
      return acc + (key !== undefined ? weights[key] : 50);
    }, 0) / data.missing_skills.length;
    return Math.round(avg);
  })();

  // Blueprint completeness: seberapa banyak phase terisi
  const blueprintScore = Math.min(100, (data.custom_blueprint?.length || 0) * 25);

  // Market readiness derived dari market_demand text
  const demandText = (data.market_analytics?.market_demand || "").toLowerCase();
  const marketReadiness = demandText.includes("sangat tinggi") || demandText.includes("very high")
    ? 90 : demandText.includes("tinggi") || demandText.includes("high") ? 75
    : demandText.includes("medium") || demandText.includes("sedang") ? 55 : 35;

  const lang = data._selectedLang || "ID";
  return [
    { axis: lang === "ID" ? "Hard Skills" : "Hard Skills", user: bd.hard_skills, industry: 80 },
    { axis: lang === "ID" ? "Soft Skills" : "Soft Skills", user: bd.soft_skills, industry: 75 },
    { axis: lang === "ID" ? "Penguasaan Tools" : "Tool Mastery", user: bd.tool_familiarity, industry: 80 },
    { axis: lang === "ID" ? "Cakupan Skill" : "Skill Coverage", user: skillCoverage, industry: 70 },
    { axis: lang === "ID" ? "Siap Belajar" : "Gap Readiness", user: gapSeverityScore, industry: 60 },
    { axis: lang === "ID" ? "Pasar Kerja" : "Market Fit", user: marketReadiness, industry: 85 },
  ];
}

// ── SHARE CARD GENERATOR ──────────────────────────────────────────────────────
async function generateShareCard(data: AuditData): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 566;
  const ctx = canvas.getContext("2d")!;
  const lang = data._selectedLang || "ID";

  // Background
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, 1080, 566);

  // Subtle grid pattern
  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1080; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 566); ctx.stroke(); }
  for (let y = 0; y < 566; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke(); }

  // Left accent bar
  ctx.fillStyle = "#ccff00";
  ctx.fillRect(0, 0, 6, 566);

  // VokeBridge label
  ctx.fillStyle = "#555";
  ctx.font = "bold 14px monospace";
  ctx.fillText("VOKEBRIDGE · CURRICULUM AUDIT REPORT · 2026", 60, 60);

  // Major
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 48px 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(data._major || "Unknown Major", 60, 130);

  // Score — big
  ctx.fillStyle = "#ccff00";
  ctx.font = "bold 140px 'Helvetica Neue', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${data.readiness_score}%`, 1020, 220);
  ctx.textAlign = "left";

  // Score label
  ctx.fillStyle = "#555";
  ctx.font = "bold 13px monospace";
  ctx.textAlign = "right";
  ctx.fillText(lang === "ID" ? "SKOR KESIAPAN KERJA" : "CAREER READINESS SCORE", 1020, 250);
  ctx.textAlign = "left";

  // Divider
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(60, 290); ctx.lineTo(1020, 290); ctx.stroke();

  // Score breakdown bars
  const breakdown = data.score_breakdown || { hard_skills: 0, soft_skills: 0, tool_familiarity: 0 };
  const bars = [
    { label: "Hard Skills", value: breakdown.hard_skills },
    { label: "Soft Skills", value: breakdown.soft_skills },
    { label: lang === "ID" ? "Penguasaan Tools" : "Tool Mastery", value: breakdown.tool_familiarity },
  ];
  bars.forEach((bar, i) => {
    const y = 330 + i * 60;
    ctx.fillStyle = "#333";
    ctx.font = "bold 12px monospace";
    ctx.fillText(bar.label.toUpperCase(), 60, y);
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(60, y + 10, 440, 8);
    ctx.fillStyle = bar.value >= 70 ? "#ccff00" : bar.value >= 40 ? "#facc15" : "#f87171";
    ctx.fillRect(60, y + 10, (440 * bar.value) / 100, 8);
    ctx.fillStyle = "#888";
    ctx.font = "12px monospace";
    ctx.fillText(`${bar.value}%`, 510, y + 18);
  });

  // Top missing skills
  ctx.fillStyle = "#333";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "right";
  ctx.fillText(lang === "ID" ? "TOP SKILL GAPS" : "TOP SKILL GAPS", 1020, 320);
  ctx.textAlign = "left";
  const topGaps = (data.missing_skills || []).slice(0, 4);
  topGaps.forEach((skill, i) => {
    const y = 340 + i * 52;
    ctx.fillStyle = "#222";
    ctx.fillRect(620, y, 400, 38);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px 'Helvetica Neue', Arial, sans-serif";
    ctx.fillText(skill.skill_name, 635, y + 16);
    const imp = skill.importance.toLowerCase();
    ctx.fillStyle = imp.includes("critical") || imp.includes("kritis") || imp.includes("tinggi") ? "#f87171"
      : imp.includes("medium") || imp.includes("sedang") ? "#facc15" : "#86efac";
    ctx.font = "bold 10px monospace";
    ctx.fillText(skill.importance.toUpperCase(), 635, y + 30);
  });

  // Footer
  ctx.fillStyle = "#333";
  ctx.fillRect(0, 530, 1080, 36);
  ctx.fillStyle = "#666";
  ctx.font = "11px monospace";
  ctx.fillText("vokebridge.app · Powered by Google Gemini AI · #JuaraVibeCoding 2026", 60, 553);

  return canvas.toDataURL("image/png");
}

// ── TEXT DICT ─────────────────────────────────────────────────────────────────
const T = {
  ID: {
    report: "LAPORAN AUDIT KURIKULUM", reset: "AUDIT ULANG",
    scoreLabel: "SKOR KESIAPAN", scoreBreakdown: "BREAKDOWN SKOR",
    hardSkills: "Hard Skills", softSkills: "Soft Skills", toolFamiliarity: "Penguasaan Tools",
    verdictLabel: "EVALUASI REKRUTER", marketLabel: "METRIK PASAR 2026",
    salary: "ESTIMASI GAJI", demand: "PERMINTAAN", competition: "PERSAINGAN",
    trendLabel: "TREN PASAR REAL-TIME", trendInsight: "Market Insight",
    trendingSkills: "Skill Trending", hotRoles: "Role Populer",
    trendPowered: "Powered by Google Search Grounding",
    matchedLabel: "SKILL YANG SUDAH MATCH",
    gapLabel: "GAP KOMPETENSI UTAMA",
    radarTitle: "ANALISIS RADAR KOMPETENSI",
    radarYou: "Kamu", radarIndustry: "Standar Industri",
    blueprintLabel: "LEARNING ROADMAP PERSONAL", estWeeks: "Estimasi:",
    viewDocs: "Buka Panduan", jobLabel: "RADAR LOWONGAN",
    copilotLabel: "AI COPILOT — RESEARCH ASSISTANT",
    copilotPlaceholder: "Tanya tentang skill, karir, atau hasil auditmu...",
    copilotSend: "Kirim",
    copilotWelcome: "Halo! Saya AI Copilot VokeBridge, powered by Google Gemini.\n\nSaya sudah membaca seluruh hasil audit kamu. Tanyakan apa saja tentang:\n• Penjelasan lebih dalam tentang skill gap kamu\n• Cara belajar skill tertentu di Indonesia\n• Strategi karir berdasarkan kondisi pasar\n• Resource belajar gratis yang spesifik",
    historyLabel: "RIWAYAT AUDIT",
    historyEmpty: "Belum ada riwayat audit.",
    historyDelete: "Hapus",
    historyLoad: "Buka",
    savePromptTitle: "Simpan Hasil Audit?",
    savePromptMsg: "Apakah kamu ingin menyimpan hasil audit ini ke riwayat sebelum melanjutkan?",
    saveYes: "Ya, Simpan",
    saveNo: "Buang Saja",
    savedBadge: "Tersimpan",
    shareCard: "SHARE CARD",
    shareCardDesc: "Download gambar ringkasan untuk dibagikan ke LinkedIn/Instagram",
    shareDownload: "Download PNG",
    gdocsExport: "EXPORT GOOGLE DOCS",
    gdocsDesc: "Buat dokumen Google Docs dengan format elegan dan data lengkap",
    gdocsBtn: "Export ke Google Docs",
    gdocsConnecting: "Menghubungkan...",
    gdocsSuccess: "Buka Dokumen",
    gdocsNote: "Memerlukan login Google",
  },
  EN: {
    report: "CURRICULUM AUDIT REPORT", reset: "RE-AUDIT",
    scoreLabel: "READINESS SCORE", scoreBreakdown: "SCORE BREAKDOWN",
    hardSkills: "Hard Skills", softSkills: "Soft Skills", toolFamiliarity: "Tool Mastery",
    verdictLabel: "RECRUITER VERDICT", marketLabel: "2026 MARKET METRICS",
    salary: "EST. SALARY", demand: "DEMAND", competition: "COMPETITION",
    trendLabel: "REAL-TIME MARKET TRENDS", trendInsight: "Market Insight",
    trendingSkills: "Trending Skills", hotRoles: "Hot Roles",
    trendPowered: "Powered by Google Search Grounding",
    matchedLabel: "SKILLS ALREADY MATCHED",
    gapLabel: "CORE COMPETENCY GAPS",
    radarTitle: "COMPETENCY RADAR ANALYSIS",
    radarYou: "You", radarIndustry: "Industry Standard",
    blueprintLabel: "PERSONAL LEARNING ROADMAP", estWeeks: "Est.:",
    viewDocs: "View Docs", jobLabel: "JOB RADAR",
    copilotLabel: "AI COPILOT — RESEARCH ASSISTANT",
    copilotPlaceholder: "Ask about your skills, career, or audit results...",
    copilotSend: "Send",
    copilotWelcome: "Hi! I'm the VokeBridge AI Copilot, powered by Google Gemini.\n\nI've read your full audit results. Ask me anything about:\n• Deeper explanations of your skill gaps\n• How to learn specific skills\n• Career strategy based on market conditions\n• Free learning resources",
    historyLabel: "AUDIT HISTORY",
    historyEmpty: "No audit history yet.",
    historyDelete: "Delete",
    historyLoad: "Open",
    savePromptTitle: "Save Audit Results?",
    savePromptMsg: "Would you like to save these audit results to your history before continuing?",
    saveYes: "Yes, Save",
    saveNo: "Discard",
    savedBadge: "Saved",
    shareCard: "SHARE CARD",
    shareCardDesc: "Download a summary image to share on LinkedIn or Instagram",
    shareDownload: "Download PNG",
    gdocsExport: "EXPORT TO GOOGLE DOCS",
    gdocsDesc: "Create a Google Doc with elegant formatting and complete audit data",
    gdocsBtn: "Export to Google Docs",
    gdocsConnecting: "Connecting...",
    gdocsSuccess: "Open Document",
    gdocsNote: "Requires Google login",
  },
};

// ── IMPORTANCE HELPERS ────────────────────────────────────────────────────────
const getImportanceColor = (importance: string) => {
  const val = importance.toLowerCase();
  if (val.includes("critical") || val.includes("kritis") || val.includes("tinggi") || val.includes("high"))
    return "border-red-400 text-red-700 bg-red-50";
  if (val.includes("medium") || val.includes("sedang")) return "border-yellow-400 text-yellow-700 bg-yellow-50";
  return "border-neutral-300 text-neutral-600 bg-white";
};

const getScoreColor = (score: number) =>
  score >= 75 ? "text-emerald-400" : score >= 50 ? "text-yellow-400" : "text-red-400";

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function BentoGrid({ data, onReset }: BentoGridProps) {
  const lang = data._selectedLang || "ID";
  const t = T[lang];
  const containerRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLHeadingElement>(null);

  // Copilot state
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>([
    { role: "model", text: t.copilotWelcome },
  ]);
  const [copilotInput, setCopilotInput] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const copilotEndRef = useRef<HTMLDivElement>(null);

  // History state
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<AuditHistoryEntry[]>([]);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Share card state
  const [shareCardUrl, setShareCardUrl] = useState<string | null>(null);
  const [generatingCard, setGeneratingCard] = useState(false);

  // Google Docs state
  const [gdocsLoading, setGdocsLoading] = useState(false);
  const [gdocsUrl, setGdocsUrl] = useState<string | null>(null);

  // Radar data
  const radarData = buildRadarData(data);

  // Load history
  useEffect(() => { setHistory(getAuditHistory()); }, []);

  // GSAP intro
  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".bento-card", { opacity: 0, y: 30, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" });
      if (scoreRef.current) {
        let scoreObj = { value: 0 };
        gsap.to(scoreObj, {
          value: data.readiness_score, duration: 1.5, ease: "power3.out",
          onUpdate: () => { if (scoreRef.current) scoreRef.current.innerText = `${Math.floor(scoreObj.value)}%`; },
        });
      }
    }, containerRef);
    return () => ctx.revert();
  }, [data]);

  // Auto-scroll copilot
  useEffect(() => {
    copilotEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [copilotMessages]);

  // ── COPILOT SEND ────────────────────────────────────────────────────────────
  const handleCopilotSend = useCallback(async () => {
    if (!copilotInput.trim() || copilotLoading) return;
    const userMsg = copilotInput.trim();
    setCopilotInput("");
    setCopilotMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setCopilotLoading(true);

    try {
      // History untuk multi-turn (exclude welcome message)
      const historyForAPI = copilotMessages
        .filter((_, i) => i > 0)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, auditContext: data, history: historyForAPI, lang }),
      });
      const json = await res.json();
      if (res.ok) {
        setCopilotMessages((prev) => [...prev, { role: "model", text: json.reply }]);
      } else {
        setCopilotMessages((prev) => [...prev, { role: "model", text: `Error: ${json.error}` }]);
      }
    } catch {
      setCopilotMessages((prev) => [...prev, { role: "model", text: "Failed to connect." }]);
    } finally {
      setCopilotLoading(false);
    }
  }, [copilotInput, copilotLoading, copilotMessages, data, lang]);

  // ── RESET WITH SAVE PROMPT ──────────────────────────────────────────────────
  const handleResetClick = () => setShowSavePrompt(true);

  const handleSaveAndReset = () => {
    if (!isSaved) {
      saveAuditToHistory(data);
      setIsSaved(true);
    }
    setShowSavePrompt(false);
    onReset();
  };

  const handleDiscardAndReset = () => {
    setShowSavePrompt(false);
    onReset();
  };

  const handleSaveOnly = () => {
    if (!isSaved) {
      saveAuditToHistory(data);
      setIsSaved(true);
      setHistory(getAuditHistory());
    }
    setShowSavePrompt(false);
  };

  // ── SHARE CARD ──────────────────────────────────────────────────────────────
  const handleGenerateShareCard = async () => {
    setGeneratingCard(true);
    try {
      const url = await generateShareCard(data);
      setShareCardUrl(url);
    } finally {
      setGeneratingCard(false);
    }
  };

  // ── GOOGLE DOCS EXPORT ──────────────────────────────────────────────────────
  const handleGDocsExport = async () => {
    setGdocsLoading(true);
    try {
      // OAuth2 via Google Identity Services popup
      const tokenClient = (window as any).google?.accounts?.oauth2?.initTokenClient({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
        scope: "https://www.googleapis.com/auth/documents https://www.googleapis.com/auth/drive.file",
        callback: async (tokenResponse: any) => {
          if (tokenResponse.error) {
            alert("Google auth failed: " + tokenResponse.error);
            setGdocsLoading(false);
            return;
          }
          try {
            const res = await fetch("/api/gdocs", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ auditData: data, accessToken: tokenResponse.access_token }),
            });
            const json = await res.json();
            if (res.ok) {
              setGdocsUrl(json.url);
            } else {
              alert("Export failed: " + json.error);
            }
          } finally {
            setGdocsLoading(false);
          }
        },
      });
      if (!tokenClient) {
        // GIS script belum load — fallback: minta user add script ke layout
        alert("Google Identity Services belum dimuat. Tambahkan script GIS ke layout.tsx terlebih dahulu.");
        setGdocsLoading(false);
        return;
      }
      tokenClient.requestAccessToken({ prompt: "consent" });
    } catch (e) {
      console.error(e);
      setGdocsLoading(false);
    }
  };

  const createLinkedInUrl = (kw: string) => `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(kw)}`;
  const createJobstreetUrl = (kw: string) => `https://www.jobstreet.co.id/id/job-search/${encodeURIComponent(kw.replace(/\s+/g, "-"))}-jobs/`;
  const scoreBreakdown = data.score_breakdown || { hard_skills: 0, soft_skills: 0, tool_familiarity: 0 };

  return (
    <div ref={containerRef} className="w-full max-w-6xl mx-auto px-4 py-12 space-y-8 select-none antialiased">

      {/* ── SAVE PROMPT MODAL ── */}
      {showSavePrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-bold text-neutral-900 mb-2">{t.savePromptTitle}</h3>
            <p className="text-sm text-neutral-500 mb-6 leading-relaxed">{t.savePromptMsg}</p>
            <div className="flex gap-3">
              <button onClick={handleSaveAndReset}
                className="flex-1 bg-neutral-950 text-white px-4 py-2.5 text-xs font-mono font-bold uppercase rounded-lg hover:bg-neutral-800 transition-colors">
                {t.saveYes}
              </button>
              <button onClick={handleDiscardAndReset}
                className="flex-1 bg-white text-neutral-900 border border-neutral-200 px-4 py-2.5 text-xs font-mono font-bold uppercase rounded-lg hover:bg-neutral-50 transition-colors">
                {t.saveNo}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── HISTORY DRAWER ── */}
      {showHistory && (
        <div className="fixed inset-y-0 right-0 z-40 w-full max-w-sm bg-white border-l border-neutral-200 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-neutral-100">
            <span className="text-xs font-mono font-bold tracking-widest text-neutral-900 uppercase">{t.historyLabel}</span>
            <button onClick={() => setShowHistory(false)} className="text-neutral-400 hover:text-neutral-900">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <p className="text-xs text-neutral-400 font-mono text-center mt-8">{t.historyEmpty}</p>
            ) : (
              history.map((entry) => {
                const cat = getScoreCategory(entry.score, lang);
                return (
                  <div key={entry.id} className="border border-neutral-200 rounded-xl p-4 bg-neutral-50">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-bold text-neutral-900">{entry.major}</p>
                        <p className="text-[10px] font-mono text-neutral-400 mt-0.5">
                          {formatRelativeTime(entry.timestamp, lang)}
                        </p>
                      </div>
                      <span className="text-lg font-black" style={{ color: cat.color }}>{entry.score}%</span>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: cat.color }}>{cat.label}</p>
                    <button
                      onClick={() => { deleteAuditFromHistory(entry.id); setHistory(getAuditHistory()); }}
                      className="mt-3 text-[10px] font-mono text-red-400 hover:text-red-600 uppercase tracking-wide"
                    >
                      {t.historyDelete}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="flex flex-wrap justify-between items-center border-b border-neutral-200 pb-4 gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase">{t.report}</span>
          {data._major && <span className="text-neutral-900 font-black uppercase tracking-wide text-sm">{data._major}</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isSaved && (
            <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded font-bold">
              ✓ {t.savedBadge}
            </span>
          )}
          <button onClick={() => setShowHistory(true)}
            className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors">
            <History className="w-3.5 h-3.5" /> {t.historyLabel}
          </button>
          <PDFDownloadLink document={<AuditPDF data={data} />}
            fileName={`VokeBridge_${data._major || "Audit"}_Report.pdf`}
            className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors text-neutral-900">
            {({ loading }) => loading ? "LOADING..." : <><Download className="w-3.5 h-3.5" /> PDF</>}
          </PDFDownloadLink>
          <button onClick={handleResetClick}
            className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-2 bg-neutral-900 text-white hover:bg-neutral-700 rounded-md transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> {t.reset}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* ── CARD: SCORE ── */}
        <SpotlightCard isDark className="bento-card md:col-span-1 bg-neutral-950 text-white p-8 rounded-2xl border border-neutral-800">
          <div className="flex flex-col h-full justify-between">
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.scoreLabel}</span>
            <h1 ref={scoreRef} className={`text-7xl font-black tracking-tighter py-4 ${getScoreColor(data.readiness_score)}`}>0%</h1>
            <div className="space-y-2 mt-2">
              <span className="text-[9px] font-mono tracking-widest text-neutral-500 font-bold uppercase">{t.scoreBreakdown}</span>
              {[
                { label: t.hardSkills, value: scoreBreakdown.hard_skills },
                { label: t.softSkills, value: scoreBreakdown.soft_skills },
                { label: t.toolFamiliarity, value: scoreBreakdown.tool_familiarity },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-[10px] font-mono text-neutral-400 mb-1">
                    <span>{item.label}</span>
                    <span className="font-bold text-white">{item.value}%</span>
                  </div>
                  <div className="w-full bg-neutral-800 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-[#ccff00] transition-all duration-1000" style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono font-bold tracking-wider mt-4">
              <CheckCircle2 className="w-4 h-4 text-[#ccff00]" /> SYSTEM_OK
            </div>
          </div>
        </SpotlightCard>

        {/* ── CARD: VERDICT ── */}
        <SpotlightCard className="bento-card md:col-span-2 bg-white border border-neutral-200 p-8 rounded-2xl">
          <div className="flex flex-col h-full">
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase mb-4">{t.verdictLabel}</span>
            <p className="text-xl md:text-2xl font-semibold tracking-tight text-neutral-900 leading-snug my-auto">
              &ldquo;{data.verdict_summary}&rdquo;
            </p>
            {data.matched_skills?.length > 0 && (
              <div className="mt-6 pt-4 border-t border-neutral-100">
                <span className="text-[9px] font-mono tracking-widest text-neutral-400 font-bold uppercase block mb-2">{t.matchedLabel}</span>
                <div className="flex flex-wrap gap-2">
                  {data.matched_skills.map((skill, i) => (
                    <span key={i} className="text-xs font-mono font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">✓ {skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </SpotlightCard>

        {/* ── CARD: MARKET METRICS ── */}
        <SpotlightCard className="bento-card md:col-span-3 bg-white border border-neutral-200 p-8 rounded-2xl">
          <div className="pb-4 border-b border-neutral-100 flex items-center gap-2 mb-6">
            <TrendingUp className="w-4 h-4 text-neutral-900" />
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.marketLabel}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: DollarSign, label: t.salary, value: data.market_analytics?.average_salary_est },
              { icon: Layers, label: t.demand, value: data.market_analytics?.market_demand },
              { icon: AlertCircle, label: t.competition, value: data.market_analytics?.competition_level },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="p-5 bg-neutral-50/50 border border-neutral-200 rounded-xl flex items-center gap-4">
                <div className="p-3 bg-neutral-900 text-white rounded-lg shrink-0"><Icon className="w-5 h-5" /></div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-wider mb-1">{label}</span>
                  <span className="text-lg font-bold text-neutral-900 tracking-tight">{value || "-"}</span>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        {/* ── CARD: JOB TRENDS ── */}
        {data.job_trends && (
          <SpotlightCard isDark className="bento-card md:col-span-3 bg-neutral-950 border border-neutral-800 p-8 rounded-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#ccff00]" />
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.trendLabel}</span>
              </div>
              <span className="text-[9px] font-mono text-neutral-600 font-bold border border-neutral-700 px-2 py-1 rounded">{t.trendPowered}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-3 bg-white/5 border border-white/10 rounded-xl p-5">
                <span className="text-[9px] font-mono text-neutral-500 font-bold uppercase tracking-wider block mb-2">{t.trendInsight}</span>
                <p className="text-sm text-neutral-200 font-medium leading-relaxed">{data.job_trends.market_insight}</p>
              </div>
              <div>
                <span className="text-[9px] font-mono text-neutral-500 font-bold uppercase tracking-wider block mb-3">{t.trendingSkills}</span>
                <div className="flex flex-wrap gap-2">
                  {data.job_trends.trending_skills?.map((skill, i) => (
                    <span key={i} className="text-[10px] font-mono font-bold px-2.5 py-1.5 bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/20 rounded-md">{skill}</span>
                  ))}
                </div>
              </div>
              <div className="md:col-span-2">
                <span className="text-[9px] font-mono text-neutral-500 font-bold uppercase tracking-wider block mb-3">{t.hotRoles}</span>
                <div className="flex flex-wrap gap-2">
                  {data.job_trends.hot_roles?.map((role, i) => (
                    <span key={i} className="text-[10px] font-mono font-bold px-2.5 py-1.5 bg-white/5 text-neutral-300 border border-white/10 rounded-md">{role}</span>
                  ))}
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}

        {/* ── CARD: RADAR CHART ── */}
        <SpotlightCard className="bento-card md:col-span-2 bg-white border border-neutral-200 p-8 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-neutral-900" />
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.radarTitle}</span>
          </div>
          <div className="flex gap-4 mb-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#3b82f6" }} />
              <span className="text-[10px] font-mono text-neutral-500">{t.radarYou}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#ccff00" }} />
              <span className="text-[10px] font-mono text-neutral-500">{t.radarIndustry}</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                <PolarGrid gridType="polygon" stroke="#e5e5e5" />
                <PolarAngleAxis dataKey="axis"
                  tick={{ fontSize: 11, fontFamily: "monospace", fontWeight: "bold", fill: "#555" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: "#bbb" }} tickCount={5} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #333", borderRadius: 8, fontSize: 11, fontFamily: "monospace" }}
                  labelStyle={{ color: "#fff", fontWeight: "bold" }}
                  itemStyle={{ color: "#ccc" }}
                  formatter={(val: any, name: string) => [`${val}%`, name]}
                />
                <Radar name={t.radarIndustry} dataKey="industry" stroke="#ccff00" fill="#ccff00" fillOpacity={0.08} strokeWidth={1.5} strokeDasharray="4 2" />
                <Radar name={t.radarYou} dataKey="user" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.25} strokeWidth={2} dot={{ r: 4, fill: "#3b82f6" }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {/* Gap notes per axis */}
          <div className="mt-4 pt-4 border-t border-neutral-100 grid grid-cols-2 gap-2">
            {radarData.map((d) => {
              const gap = d.industry - d.user;
              return (
                <div key={d.axis} className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-neutral-500 truncate">{d.axis}</span>
                  <span className={`font-bold ml-2 shrink-0 ${gap > 20 ? "text-red-500" : gap > 5 ? "text-yellow-500" : "text-emerald-500"}`}>
                    {gap > 0 ? `▼ ${gap}%` : `✓ +${Math.abs(gap)}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </SpotlightCard>

        {/* ── CARD: GAP SKILLS ── */}
        <SpotlightCard className="bento-card md:col-span-1 bg-white border border-neutral-200 p-8 rounded-2xl overflow-y-auto max-h-[520px]">
          <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold block uppercase mb-4 sticky top-0 bg-white pb-2">{t.gapLabel}</span>
          <div className="space-y-4">
            {data.missing_skills.map((skill, index) => (
              <div key={index} className="border border-neutral-200 p-4 bg-neutral-50/50 rounded-xl">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-neutral-900 text-sm tracking-tight leading-tight pr-2">{skill.skill_name}</h3>
                  <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded shrink-0 ${getImportanceColor(skill.importance)}`}>{skill.importance}</span>
                </div>
                <p className="text-xs text-neutral-600 leading-relaxed mb-3">{skill.why_it_matters}</p>
                <div className="flex flex-wrap gap-2">
                  {skill.recommended_platforms.map((pf, pIdx) => (
                    <a key={pIdx} href={pf.url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-neutral-900 hover:text-blue-600 underline underline-offset-2 decoration-neutral-300 transition-colors">
                      {pf.platform_name} <ExternalLink className="w-2.5 h-2.5 text-neutral-400" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        {/* ── CARD: BLUEPRINT ── */}
        <SpotlightCard className="bento-card md:col-span-3 bg-white border border-neutral-200 p-8 rounded-2xl flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <BookOpen className="w-4 h-4 text-neutral-900" />
            <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold block uppercase">{t.blueprintLabel}</span>
            {data._duration && (
              <span className="ml-auto text-[10px] font-mono text-blue-600 font-bold border border-blue-200 bg-blue-50 px-2 py-0.5 rounded">
                {data._duration} {lang === "ID" ? "MINGGU" : "WEEKS"}
              </span>
            )}
          </div>
          <div className="flex gap-5 overflow-x-auto pb-4 flex-grow scrollbar-thin cursor-grab active:cursor-grabbing">
            {data.custom_blueprint.map((plan, index) => (
              <div key={index} className="min-w-[280px] flex-1 bg-neutral-50 border border-neutral-200 p-6 flex flex-col justify-between rounded-xl">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold text-blue-600 uppercase tracking-wider">{plan.phase}</span>
                    {plan.estimated_weeks && (
                      <span className="flex items-center gap-1 text-[9px] font-mono text-neutral-400">
                        <Clock className="w-3 h-3" /> {plan.estimated_weeks}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-neutral-900 text-lg mb-4 border-b border-neutral-200 pb-3 tracking-tight">{plan.focus}</h4>
                  <ul className="space-y-3">
                    {plan.action_items.map((item, idx) => (
                      <li key={idx} className="text-sm text-neutral-600 font-medium flex items-start gap-2.5 leading-relaxed">
                        <span className="mt-2 block h-1.5 w-1.5 rounded-full bg-neutral-300 shrink-0"></span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-6 mt-4">
                  <a href={plan.resource_link} target="_blank" rel="noopener noreferrer"
                    className="text-xs font-bold text-neutral-900 hover:text-blue-600 uppercase tracking-wider flex items-center gap-1 transition-colors">
                    {t.viewDocs} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        {/* ── CARD: JOB RADAR ── */}
        <SpotlightCard isDark className="bento-card md:col-span-1 bg-neutral-950 text-white border border-neutral-800 p-8 rounded-2xl flex flex-col">
          <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold block mb-6 uppercase flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#ccff00]" /> {t.jobLabel}
          </span>
          <div className="space-y-4 flex-grow overflow-y-auto max-h-[360px] pr-2 scrollbar-thin">
            {data.job_recommendations?.map((job, index) => (
              <div key={index} className="bg-white/5 border border-white/10 p-5 rounded-xl hover:bg-white/10 transition-colors">
                <h4 className="text-sm font-bold text-white mb-2 tracking-tight">{job.role_title}</h4>
                <p className="text-xs text-neutral-400 leading-relaxed mb-4 font-medium">{job.match_reason}</p>
                <div className="flex gap-2">
                  <a href={createLinkedInUrl(job.linkedin_keyword)} target="_blank" rel="noopener noreferrer"
                    className="flex-1 bg-[#0a66c2] text-white text-[10px] font-mono font-bold uppercase py-2.5 rounded-md flex items-center justify-center gap-1.5 hover:bg-[#004182] transition-colors">
                    <Search className="w-3 h-3" /> LinkedIn
                  </a>
                  <a href={createJobstreetUrl(job.linkedin_keyword)} target="_blank" rel="noopener noreferrer"
                    className="flex-1 bg-white text-neutral-950 text-[10px] font-mono font-bold uppercase py-2.5 rounded-md flex items-center justify-center gap-1.5 hover:bg-neutral-200 transition-colors">
                    <Search className="w-3 h-3" /> Jobstreet
                  </a>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        {/* ── CARD: SHARE CARD + GOOGLE DOCS ── */}
        <SpotlightCard className="bento-card md:col-span-2 bg-white border border-neutral-200 p-8 rounded-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            {/* Share Card */}
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <Share2 className="w-4 h-4 text-neutral-900" />
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.shareCard}</span>
              </div>
              <p className="text-xs text-neutral-500 mb-4 leading-relaxed">{t.shareCardDesc}</p>
              {shareCardUrl ? (
                <div className="flex flex-col gap-3 flex-1">
                  <img src={shareCardUrl} alt="Share Card Preview" className="w-full rounded-lg border border-neutral-200 object-cover" />
                  <a href={shareCardUrl} download={`VokeBridge_${data._major || "Audit"}_Share.png`}
                    className="flex items-center justify-center gap-2 bg-neutral-950 text-white px-4 py-2.5 text-xs font-mono font-bold uppercase rounded-lg hover:bg-neutral-800 transition-colors">
                    <Download className="w-3.5 h-3.5" /> {t.shareDownload}
                  </a>
                </div>
              ) : (
                <button onClick={handleGenerateShareCard} disabled={generatingCard}
                  className="mt-auto flex items-center justify-center gap-2 bg-neutral-950 text-white px-4 py-3 text-xs font-mono font-bold uppercase rounded-xl hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors">
                  {generatingCard ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating...</> : <><Share2 className="w-3.5 h-3.5" /> Generate Card</>}
                </button>
              )}
            </div>

            {/* Google Docs Export */}
            <div className="flex flex-col border-l border-neutral-100 pl-6">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-neutral-900" />
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase">{t.gdocsExport}</span>
              </div>
              <p className="text-xs text-neutral-500 mb-4 leading-relaxed">{t.gdocsDesc}</p>
              <p className="text-[10px] font-mono text-neutral-400 mb-4 italic">{t.gdocsNote}</p>
              {gdocsUrl ? (
                <a href={gdocsUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-auto flex items-center justify-center gap-2 bg-[#1a73e8] text-white px-4 py-3 text-xs font-mono font-bold uppercase rounded-xl hover:bg-[#1557b0] transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> {t.gdocsSuccess}
                </a>
              ) : (
                <button onClick={handleGDocsExport} disabled={gdocsLoading}
                  className="mt-auto flex items-center justify-center gap-2 bg-[#1a73e8] text-white px-4 py-3 text-xs font-mono font-bold uppercase rounded-xl hover:bg-[#1557b0] disabled:bg-neutral-200 disabled:text-neutral-400 transition-colors">
                  {gdocsLoading ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> {t.gdocsConnecting}</> : <><FileText className="w-3.5 h-3.5" /> {t.gdocsBtn}</>}
                </button>
              )}
            </div>
          </div>
        </SpotlightCard>

        {/* ── CARD: AI COPILOT ── */}
        <SpotlightCard className="bento-card md:col-span-3 bg-white border border-neutral-200 rounded-2xl flex flex-col overflow-hidden">
          {/* Copilot Header */}
          <div className="flex items-center gap-3 p-6 border-b border-neutral-100 bg-neutral-950">
            <div className="p-2 bg-[#ccff00] rounded-lg">
              <Bot className="w-4 h-4 text-neutral-950" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-neutral-400 font-bold uppercase block">{t.copilotLabel}</span>
              <span className="text-[9px] font-mono text-neutral-600">Powered by Google Gemini · Context-Aware</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[400px] bg-neutral-950">
            {copilotMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "model" && (
                  <div className="w-6 h-6 bg-[#ccff00] rounded-full flex items-center justify-center mr-2 mt-1 shrink-0">
                    <Bot className="w-3 h-3 text-neutral-950" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-white text-neutral-900 font-medium"
                    : "bg-white/5 text-neutral-200 border border-white/10"
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {copilotLoading && (
              <div className="flex justify-start">
                <div className="w-6 h-6 bg-[#ccff00] rounded-full flex items-center justify-center mr-2 mt-1 shrink-0">
                  <Bot className="w-3 h-3 text-neutral-950" />
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-neutral-400 animate-spin" />
                  <span className="text-xs text-neutral-500 font-mono">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={copilotEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-neutral-800 bg-neutral-950">
            <div className="flex gap-3">
              <input
                type="text"
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleCopilotSend(); } }}
                placeholder={t.copilotPlaceholder}
                disabled={copilotLoading}
                className="flex-1 bg-white/5 border border-white/10 text-neutral-200 placeholder-neutral-600 px-4 py-3 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-[#ccff00]/30 transition-all"
              />
              <button onClick={handleCopilotSend} disabled={copilotLoading || !copilotInput.trim()}
                className="bg-[#ccff00] text-neutral-950 px-5 py-3 rounded-xl font-bold hover:bg-[#b3e600] disabled:bg-neutral-700 disabled:text-neutral-500 transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </SpotlightCard>

      </div>
    </div>
  );
}
