"use client";

import { useEffect } from "react";
import { usePredictionStore } from "../store/usePredictionStore";
import { getFlagUrl } from "../data/teams";
import { Award, ArrowRight } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

interface TrophyRevealProps {
  championName: string;
  onClose: () => void;
}

export default function TrophyReveal({ championName, onClose }: TrophyRevealProps) {
  const { setStep } = usePredictionStore();
  const getMatchTeams = usePredictionStore((state) => state.getMatchTeams);
  const finalTeams = getMatchTeams("final");
  const champion = finalTeams.teamA?.name === championName ? finalTeams.teamA : finalTeams.teamB;

  useEffect(() => {
    // 1. Trigger massive confetti bursts
    const duration = 4 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      // Left side burst
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ["#D1E823", "#FFFFFF", "#182328"],
      });
      // Right side burst
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ["#D1E823", "#FFFFFF", "#182328"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    
    frame();
  }, []);

  if (!champion) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10191C]/95 backdrop-blur-md overflow-hidden select-none">
      
      {/* Stadium spotlight glow animations */}
      <div className="absolute top-0 left-1/4 w-[1px] h-[500px] bg-primary/30 shadow-[0_0_100px_30px_rgba(209,232,35,0.4)] rotate-12 origin-top animate-pulse"></div>
      <div className="absolute top-0 right-1/4 w-[1px] h-[500px] bg-primary/30 shadow-[0_0_100px_30px_rgba(209,232,35,0.4)] -rotate-12 origin-top animate-pulse delay-500"></div>

      {/* Main card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="relative max-w-lg w-full mx-4 glass-card border-primary/30 rounded-3xl p-8 shadow-[0_0_50px_rgba(209,232,35,0.15)] flex flex-col items-center text-center gap-6"
      >
        {/* Glow behind trophy */}
        <div className="absolute top-20 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>

        {/* Header */}
        <span className="text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20 bg-primary/10 px-3 py-1 rounded-full text-glow">
          World Cup Champion Crowned
        </span>

        {/* Trophy Animation */}
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotateY: [0, 15, 0, -15, 0] 
          }}
          transition={{ 
            repeat: Infinity,
            duration: 5,
            ease: "easeInOut"
          }}
          className="relative w-28 h-28 my-4"
        >
          <img
            src="/trophy.png"
            alt="FIFA World Cup Trophy"
            crossOrigin="anonymous"
            className="w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(209,232,35,0.6)]"
          />
        </motion.div>

        {/* Champion Team Flag and Name */}
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-20 relative overflow-hidden rounded-md border border-white/10 shadow-lg">
            <Image
              src={getFlagUrl(champion.iso)}
              alt={`${champion.name} Flag`}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
          <h3 className="font-display font-black text-4xl text-white tracking-tight uppercase">
            {champion.name}
          </h3>
          <span className="font-display text-xs text-white/50 tracking-wider font-extrabold uppercase -mt-1">
            2026 World Champion
          </span>
        </div>

        {/* Congratulatory subtext */}
        <p className="text-sm text-brand-text-muted max-w-sm px-4">
          Your prediction is complete! The bracket is locked and saved. Advance to view your full prediction poster.
        </p>

        {/* Next CTA */}
        <button
          onClick={() => {
            onClose();
            setStep(9); // Jump to results screen
          }}
          className="w-full mt-4 flex items-center justify-center gap-2 bg-primary text-brand-bg py-4 rounded-full font-display font-extrabold uppercase tracking-wider text-sm shadow-lg shadow-primary/25 cursor-pointer hover:shadow-primary/45 transition-all active:scale-95"
        >
          <span>See Results Poster</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );
}
