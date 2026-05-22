// lib/auditHistory.ts
// Manajemen Audit History via localStorage
// Arsitektur: siap migrasi ke Firestore/database tanpa ubah interface

export interface AuditHistoryEntry {
  id: string;           // UUID
  timestamp: number;    // Unix ms
  major: string;        // Jurusan
  score: number;        // Readiness score
  lang: "ID" | "EN";
  data: any;            // Full audit data
}

const STORAGE_KEY = "vokebridge_audit_history";
const MAX_ENTRIES = 20; // Batas supaya localStorage tidak penuh

// ── READ ──────────────────────────────────────────────────────────────────────
export function getAuditHistory(): AuditHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AuditHistoryEntry[];
  } catch {
    return [];
  }
}

// ── SAVE ──────────────────────────────────────────────────────────────────────
export function saveAuditToHistory(data: any): AuditHistoryEntry {
  const entry: AuditHistoryEntry = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    major: data._major || "Unknown",
    score: data.readiness_score ?? 0,
    lang: data._selectedLang || "ID",
    data,
  };

  const existing = getAuditHistory();
  // Simpan terbaru di depan, batasi MAX_ENTRIES
  const updated = [entry, ...existing].slice(0, MAX_ENTRIES);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    // localStorage penuh? Hapus yang paling lama
    const trimmed = updated.slice(0, Math.floor(MAX_ENTRIES / 2));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }

  return entry;
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export function deleteAuditFromHistory(id: string): void {
  const existing = getAuditHistory();
  const updated = existing.filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function clearAllHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// ── FORMAT HELPERS ────────────────────────────────────────────────────────────
export function formatRelativeTime(timestamp: number, lang: "ID" | "EN" = "ID"): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (lang === "ID") {
    if (mins < 1) return "Baru saja";
    if (mins < 60) return `${mins} menit lalu`;
    if (hours < 24) return `${hours} jam lalu`;
    if (days < 30) return `${days} hari lalu`;
    return new Date(timestamp).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  } else {
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 30) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  }
}

export function getScoreCategory(score: number, lang: "ID" | "EN" = "ID"): {
  label: string;
  color: string;
} {
  if (score >= 75) return { label: lang === "ID" ? "Siap Kerja" : "Job Ready", color: "#16a34a" };
  if (score >= 50) return { label: lang === "ID" ? "Perlu Persiapan" : "Needs Prep", color: "#ca8a04" };
  return { label: lang === "ID" ? "Perlu Banyak Belajar" : "Needs Work", color: "#dc2626" };
}
