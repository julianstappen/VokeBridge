"use client";

import { useState } from "react";
import { ArrowRight, Sparkles, ChevronDown, BookOpen, Edit3 } from "lucide-react";

// Daftar 20 jurusan SMK terpopuler berdasarkan data Kemdikbudristek
// Diurutkan berdasarkan populasi siswa
export const SMK_MAJORS = [
  { value: "RPL", label: "Rekayasa Perangkat Lunak (RPL)" },
  { value: "TKJ", label: "Teknik Komputer & Jaringan (TKJ)" },
  { value: "MM", label: "Multimedia (MM)" },
  { value: "AK", label: "Akuntansi & Keuangan Lembaga" },
  { value: "PM", label: "Pemasaran / Bisnis Daring & Pemasaran" },
  { value: "AP", label: "Otomatisasi & Tata Kelola Perkantoran" },
  { value: "TBO", label: "Tata Boga / Kuliner" },
  { value: "TBS", label: "Tata Busana / Fashion Design" },
  { value: "TKR", label: "Teknik Kendaraan Ringan (Otomotif)" },
  { value: "TITL", label: "Teknik Instalasi Tenaga Listrik" },
  { value: "DP", label: "Desain Pemodelan & Informasi Bangunan" },
  { value: "KJY", label: "Kriya Kreatif Kayu & Rotan" },
  { value: "TKRO", label: "Teknik & Bisnis Sepeda Motor" },
  { value: "DKV", label: "Desain Komunikasi Visual (DKV)" },
  { value: "APHP", label: "Agribisnis Pengolahan Hasil Pertanian" },
  { value: "ATK", label: "Animasi" },
  { value: "TGB", label: "Teknik Gambar Bangunan" },
  { value: "PPLG", label: "Pengembangan Perangkat Lunak & GIM (PPLG)" },
  { value: "SIJA", label: "Sistem Informatika, Jaringan & Aplikasi (SIJA)" },
  { value: "KA", label: "Kimia Analisis" },
];

interface InputFormProps {
  onStartAudit: () => void;
  onAuditComplete: (data: any) => void;
}

const dictionary = {
  ID: {
    title: "Bridge the Gap.",
    subtitle: "Audit kurikulum SMK-mu secara real-time dengan standar industri teknologi Indonesia 2026.",
    labelMajor: "01 / PILIH JURUSAN SMK",
    labelSyllabusMode: "02 / MODE INPUT KURIKULUM",
    modeAuto: "Otomatis (Kurikulum Standar Kemendikbudristek)",
    modeCustom: "Custom (Paste silabus/materi spesifik sekolahmu)",
    labelSyllabus: "02B / RANGKUMAN MATERI YANG SUDAH DIPELAJARI",
    placeholderSyllabus: "Contoh: HTML, CSS, Dasar PHP, CRUD MySQL, Java OOP, dasar React...",
    labelJob: "03 / KUALIFIKASI LOWONGAN KERJA IMPIAN",
    placeholderJob: "Contoh: Junior Frontend Developer. Syarat: React/Next.js, Tailwind CSS, REST API...",
    labelDuration: "04 / TARGET DURASI ROADMAP BELAJAR",
    btnSubmit: "MULAI AUDIT KURIKULUM",
    selectPlaceholder: "Pilih jurusan...",
  },
  EN: {
    title: "Bridge the Gap.",
    subtitle: "Audit your vocational school curriculum in real-time against 2026 Indonesian tech industry standards.",
    labelMajor: "01 / SELECT YOUR MAJOR",
    labelSyllabusMode: "02 / CURRICULUM INPUT MODE",
    modeAuto: "Auto (Standard Kemendikbudristek Curriculum)",
    modeCustom: "Custom (Paste your school's specific syllabus)",
    labelSyllabus: "02B / SUBJECTS YOU'VE ALREADY STUDIED",
    placeholderSyllabus: "e.g., HTML, CSS, Basic PHP, MySQL CRUD, Java OOP, basic React...",
    labelJob: "03 / DREAM JOB QUALIFICATIONS",
    placeholderJob: "e.g., Junior Frontend Developer. Req: React/Next.js, Tailwind CSS, REST API...",
    labelDuration: "04 / LEARNING ROADMAP TARGET DURATION",
    btnSubmit: "LAUNCH CURRICULUM AUDIT",
    selectPlaceholder: "Select major...",
  },
};

export default function InputForm({ onStartAudit, onAuditComplete }: InputFormProps) {
  const [lang, setLang] = useState<"ID" | "EN">("ID");
  const [major, setMajor] = useState("");
  const [syllabusMode, setSyllabusMode] = useState<"auto" | "custom">("auto");
  const [syllabus, setSyllabus] = useState("");
  const [jobExpectation, setJobExpectation] = useState("");
  const [duration, setDuration] = useState<number>(8);
  const [isLoading, setIsLoading] = useState(false);

  const t = dictionary[lang];

  const selectedMajorLabel = SMK_MAJORS.find((m) => m.value === major)?.label || major;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!major) return;

    onStartAudit();
    setIsLoading(true);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          major,
          majorLabel: selectedMajorLabel,
          syllabusMode,
          syllabus: syllabusMode === "custom" ? syllabus : "",
          jobExpectation,
          duration,
          lang,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        onAuditComplete(data);
      } else {
        alert(data.error || "Terjadi error.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal terhubung ke server.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-12 select-none">
      {/* LANGUAGE SELECTOR */}
      <div className="flex justify-end mb-6 text-xs font-mono">
        <div className="border border-neutral-200 bg-white px-3 py-1 flex gap-2">
          <button
            type="button"
            onClick={() => setLang("ID")}
            className={lang === "ID" ? "text-neutral-900 font-bold underline" : "text-neutral-400"}
          >
            ID
          </button>
          <span className="text-neutral-200">|</span>
          <button
            type="button"
            onClick={() => setLang("EN")}
            className={lang === "EN" ? "text-neutral-900 font-bold underline" : "text-neutral-400"}
          >
            EN
          </button>
        </div>
      </div>

      {/* HEADER */}
      <div className="mb-12">
        <h1 className="text-4xl md:text-5xl font-normal tracking-tight text-neutral-900 mb-4">
          Bridge the <span className="font-serif italic font-bold">Gap</span>.
        </h1>
        <p className="text-neutral-500 text-sm md:text-base font-normal max-w-md leading-relaxed">
          {t.subtitle}
        </p>
      </div>

      {/* FORM */}
      <form onSubmit={handleSubmit} className="space-y-10">

        {/* FIELD 1: DROPDOWN JURUSAN */}
        <div className="space-y-2 border-b border-neutral-100 pb-2">
          <label className="block text-[10px] font-mono tracking-wider text-neutral-400 font-bold">
            {t.labelMajor}
          </label>
          <div className="relative">
            <select
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              disabled={isLoading}
              required
              className="w-full bg-transparent py-2 text-base font-medium text-neutral-900 focus:outline-none appearance-none cursor-pointer pr-8 disabled:text-neutral-300"
            >
              <option value="" disabled className="text-neutral-300">
                {t.selectPlaceholder}
              </option>
              {SMK_MAJORS.map((m) => (
                <option key={m.value} value={m.value} className="text-neutral-900 bg-white">
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
          </div>
        </div>

        {/* FIELD 2: MODE SILABUS */}
        <div className="space-y-3">
          <label className="block text-[10px] font-mono tracking-wider text-neutral-400 font-bold">
            {t.labelSyllabusMode}
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSyllabusMode("auto")}
              disabled={isLoading}
              className={`flex-1 flex items-center gap-2 px-4 py-3 text-xs font-mono font-bold tracking-wide border transition-all text-left ${
                syllabusMode === "auto"
                  ? "bg-neutral-950 text-white border-neutral-950"
                  : "bg-white text-neutral-400 border-neutral-200 hover:border-neutral-400 hover:text-neutral-700"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="leading-tight">{t.modeAuto}</span>
            </button>
            <button
              type="button"
              onClick={() => setSyllabusMode("custom")}
              disabled={isLoading}
              className={`flex-1 flex items-center gap-2 px-4 py-3 text-xs font-mono font-bold tracking-wide border transition-all text-left ${
                syllabusMode === "custom"
                  ? "bg-neutral-950 text-white border-neutral-950"
                  : "bg-white text-neutral-400 border-neutral-200 hover:border-neutral-400 hover:text-neutral-700"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 shrink-0" />
              <span className="leading-tight">{t.modeCustom}</span>
            </button>
          </div>

          {/* Custom Syllabus Textarea — hanya muncul jika mode custom */}
          {syllabusMode === "custom" && (
            <div className="border-b border-neutral-100 pb-2 pt-2">
              <label className="block text-[10px] font-mono tracking-wider text-neutral-400 font-bold mb-2">
                {t.labelSyllabus}
              </label>
              <textarea
                rows={3}
                placeholder={t.placeholderSyllabus}
                value={syllabus}
                onChange={(e) => setSyllabus(e.target.value)}
                disabled={isLoading}
                required
                className="w-full bg-transparent py-2 text-base font-medium text-neutral-900 placeholder-neutral-300 focus:outline-none resize-none"
              />
            </div>
          )}
        </div>

        {/* FIELD 3: JOB DESCRIPTION */}
        <div className="space-y-2 border-b border-neutral-100 pb-2">
          <label className="block text-[10px] font-mono tracking-wider text-neutral-400 font-bold">
            {t.labelJob}
          </label>
          <textarea
            rows={3}
            placeholder={t.placeholderJob}
            value={jobExpectation}
            onChange={(e) => setJobExpectation(e.target.value)}
            disabled={isLoading}
            required
            className="w-full bg-transparent py-2 text-base font-medium text-neutral-900 placeholder-neutral-300 focus:outline-none resize-none"
          />
        </div>

        {/* FIELD 4: DURATION */}
        <div className="space-y-3">
          <label className="block text-[10px] font-mono tracking-wider text-neutral-400 font-bold">
            {t.labelDuration}
          </label>
          <div className="flex gap-2 flex-wrap">
            {[4, 8, 12].map((weeks) => (
              <button
                key={weeks}
                type="button"
                onClick={() => setDuration(weeks)}
                disabled={isLoading}
                className={`px-5 py-2.5 text-xs font-mono font-bold tracking-wider border transition-all ${
                  duration === weeks
                    ? "bg-neutral-950 text-white border-neutral-950"
                    : "bg-white text-neutral-400 border-neutral-200 hover:border-neutral-400 hover:text-neutral-900"
                }`}
              >
                {weeks} {lang === "ID" ? "MINGGU" : "WEEKS"}{" "}
                {weeks === 8 && `(${lang === "ID" ? "REKOMENDASI" : "RECOMMENDED"})`}
              </button>
            ))}
          </div>
        </div>

        {/* SUBMIT */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isLoading || !major}
            className="bg-neutral-950 text-white px-8 py-3.5 text-xs font-mono font-bold tracking-widest uppercase hover:bg-neutral-800 transition-colors flex items-center gap-2 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <span>EVALUATING SYSTEM...</span>
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
              </>
            ) : (
              <>
                <span>{t.btnSubmit}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
