"use client";

import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import InputForm from "@/components/InputForm";
import BentoGrid from "@/components/BentoGrid";
import TerminalLoader from "@/components/TerminalLoader";

export default function Home() {
  const [auditData, setAuditData] = useState<any>(null);

  // State baru khusus untuk mengontrol kemunculan TerminalLoader
  const [isWaitingForAPI, setIsWaitingForAPI] = useState(false);

  const pageContainerRef = useRef<HTMLDivElement>(null);
  const curtainLeftRef = useRef<HTMLDivElement>(null);
  const curtainRightRef = useRef<HTMLDivElement>(null);
  const bgTextureRef = useRef<HTMLDivElement>(null);

  // Efek Mouse Move Parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!bgTextureRef.current) return;
      const { clientX, clientY } = e;
      const moveX = (clientX - window.innerWidth / 2) * 0.015;
      const moveY = (clientY - window.innerHeight / 2) * 0.015;

      gsap.to(bgTextureRef.current, {
        x: moveX,
        y: moveY,
        duration: 1,
        ease: "power2.out",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Fungsi dipanggil saat API Gemini selesai mengembalikan data
  const handleAuditComplete = (data: any) => {
    const tl = gsap.timeline();

    // 1. Tutup layar dengan tirai
    tl.to([curtainLeftRef.current, curtainRightRef.current], {
      width: "50%",
      duration: 0.5,
      ease: "power3.inOut",
      onComplete: () => {
        // 2. TEPAT SAAT LAYAR GELAP, KITA SWAP KOMPONENNYA
        setIsWaitingForAPI(false);
        setAuditData(data);

        // Siapkan animasi BentoGrid muncul dari bawah
        gsap.fromTo(
          pageContainerRef.current,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
        );
      },
    })
      // 3. Buka kembali tirainya
      .to([curtainLeftRef.current, curtainRightRef.current], {
        width: "0%",
        duration: 0.5,
        ease: "power3.inOut",
      });
  };

  const handleReset = () => {
    gsap.to(pageContainerRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.4,
      ease: "power2.inOut",
      onComplete: () => {
        setAuditData(null);
        setIsWaitingForAPI(false);
        gsap.to(pageContainerRef.current, { opacity: 1, y: 0, duration: 0.4 });
      },
    });
  };

  return (
    <main className="min-h-screen bg-[#fafafa] text-neutral-900 overflow-x-hidden relative selection:bg-neutral-900 selection:text-white">
      {/* BACKGROUND LAYER v3 */}
      <div
        ref={bgTextureRef}
        className="fixed inset-0 pointer-events-none opacity-[0.04] z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 50%, #000 1px, transparent 1px),
            linear-gradient(to right, #000 1px, transparent 1px),
            linear-gradient(to bottom, #000 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px, 120px 120px, 120px 120px",
        }}
      />

      {/* TRANSITION CURTAIN */}
      <div className="fixed inset-0 pointer-events-none z-50 flex justify-between">
        <div
          ref={curtainLeftRef}
          className="h-full w-0 bg-neutral-950 border-r border-neutral-800"
        />
        <div
          ref={curtainRightRef}
          className="h-full w-0 bg-neutral-950 border-l border-neutral-800"
        />
      </div>

      {/* RENDER KONTEN UTAMA */}
      <div
        ref={pageContainerRef}
        className="relative z-10 min-h-screen flex flex-col justify-between"
      >
        <div className="flex-grow flex items-center justify-center py-12">
          {/* Tampilkan Form jika tidak ada data dan tidak sedang loading */}
          {!auditData && !isWaitingForAPI && (
            <InputForm
              onStartAudit={() => setIsWaitingForAPI(true)}
              onAuditComplete={handleAuditComplete}
            />
          )}

          {/* Tampilkan Terminal Skeleton selama API bekerja */}
          {isWaitingForAPI && <TerminalLoader />}

          {/* Tampilkan Hasil Audit setelah tirai terbuka */}
          {auditData && <BentoGrid data={auditData} onReset={handleReset} />}
        </div>

        <footer className="w-full text-center py-8 text-[10px] uppercase tracking-widest text-neutral-400 font-bold border-t border-neutral-200/60 bg-white/50 backdrop-blur-xs">
          VokeBridge &mdash; Architectural AI Audit System &copy; 2026
        </footer>
      </div>
    </main>
  );
}
