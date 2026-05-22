"use client";

import { useEffect, useState } from "react";
import { Terminal } from "lucide-react";

const loadingSteps = [
  "> Menginisialisasi koneksi server aman...",
  "> Mengekstrak data silabus vokasi...",
  "> Membaca tren pasar industri 2026...",
  "> Menganalisis gap kompetensi...",
  "> Merakit cetak biru akselerasi...",
  "> Mencari target loker di LinkedIn...",
  "> Memfinalisasi laporan audit...",
];

export default function TerminalLoader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < loadingSteps.length - 1) return prev + 1;
        return prev;
      });
    }, 2000); // Ganti teks setiap 2 detik

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto my-12 bg-neutral-950 border border-neutral-800 rounded-md p-6 font-mono text-sm shadow-2xl">
      <div className="flex items-center gap-3 mb-6 border-b border-neutral-800 pb-4">
        <Terminal className="w-5 h-5 text-neutral-400" />
        <span className="text-neutral-400 font-bold uppercase tracking-wider text-xs">
          System Execution
        </span>
      </div>

      <div className="space-y-3">
        {loadingSteps.map((step, index) => (
          <div
            key={index}
            className={`transition-all duration-300 ${
              index < currentStep
                ? "text-neutral-500"
                : index === currentStep
                  ? "text-[#ccff00]"
                  : "hidden"
            }`}
          >
            {step}{" "}
            {index < currentStep && (
              <span className="text-emerald-500 ml-2">[DONE]</span>
            )}
            {index === currentStep && (
              <span className="animate-pulse ml-1">_</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
