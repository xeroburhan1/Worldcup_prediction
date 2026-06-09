"use client";

import React, { useEffect, useRef, useState, Suspense } from "react";
import { usePredictionStore } from "../store/usePredictionStore";
import { getFlagUrl } from "../data/teams";
import Header from "../components/Header";
import GroupStage from "../components/GroupStage";
import ThirdPlaceSelector from "../components/ThirdPlaceSelector";
import KnockoutBracket from "../components/KnockoutBracket";
import TrophyReveal from "../components/TrophyReveal";
import ResultsScreen from "../components/ResultsScreen";
import PosterExport from "../components/PosterExport";
import Achievements from "../components/Achievements";
import { Trophy, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";

function PredictionAppContent() {
  const { 
    step, 
    setStep, 
    loadShareCode, 
    knockoutMatches, 
    isReadOnly 
  } = usePredictionStore();

  const searchParams = useSearchParams();
  const [showAchievements, setShowAchievements] = useState(false);
  const [showTrophyReveal, setShowTrophyReveal] = useState(false);
  const [champName, setChampName] = useState("");
  
  const posterRef = useRef<HTMLDivElement>(null);

  // Check URL share code on mount
  useEffect(() => {
    const code = searchParams.get("p");
    if (code) {
      loadShareCode(code);
    }
  }, [searchParams, loadShareCode]);

  // Monitor champion selection in Step 8 to trigger TrophyReveal overlay
  useEffect(() => {
    if (step === 8) {
      const winner = knockoutMatches["final"];
      if (winner) {
        if (winner !== champName) {
          const timer = setTimeout(() => {
            setChampName(winner);
            setShowTrophyReveal(true);
          }, 0);
          return () => clearTimeout(timer);
        }
      } else {
        setChampName("");
      }
    }
  }, [knockoutMatches, step, champName]);

  // Render active wizard step
  const renderStep = () => {
    switch (step) {
      case 0:
        return <HeroLanding onStart={() => setStep(1)} />;
      case 1:
        return <GroupStage />;
      case 2:
        return <ThirdPlaceSelector />;
      case 3:
      case 4:
      case 5:
      case 6:
      case 7:
      case 8:
        return <KnockoutBracket />;
      case 9:
        return <ResultsScreen />;
      default:
        return <HeroLanding onStart={() => setStep(1)} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-white stadium-bg">
      {/* Header Bar */}
      <Header onShowAchievements={() => setShowAchievements(true)} />

      {/* Main Container */}
      <main className="flex-1 flex flex-col justify-center py-6 relative z-10">
        {renderStep()}
      </main>

      {/* Achievements Slideout Panel */}
      <Achievements 
        isOpen={showAchievements} 
        onClose={() => setShowAchievements(false)} 
      />

      {/* Trophy Reveal Animation Overlay */}
      {showTrophyReveal && (
        <TrophyReveal 
          championName={champName} 
          onClose={() => setShowTrophyReveal(false)} 
        />
      )}

      {/* Off-screen Poster Container used for PNG render exports */}
      {step === 9 && (
        <PosterExport posterRef={posterRef} />
      )}

      {/* Premium Footer */}
      <footer className="w-full border-t border-white/5 py-6 bg-brand-dark/30 z-10">
        <div className="mx-auto max-w-7xl px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-xs text-white/30 font-bold uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <img 
              src="/dextrodevs.png" 
              alt="Dextro Devs Logo" 
              className="h-4 w-auto object-contain"
            />
            <span className="font-display font-black text-white lowercase">dextro devs</span>
          </div>
            
            <p>
              © 2026 FIFA World Cup Prediction. Not affiliated with FIFA. 
            </p>

            <a 
              href="https://www.dextrodevs.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors lowercase"
            >
              www.dextrodevs.com
            </a>
          </div>
        </footer>
      </div>
  );
}

// Hero Landing Page Component
interface HeroProps {
  onStart: () => void;
}
function HeroLanding({ onStart }: HeroProps) {
  // Floating flag config for dynamic UI
  const floatingFlags = [
    { iso: "us", style: { top: "15%", left: "10%", delay: 0 } },
    { iso: "mx", style: { top: "25%", right: "8%", delay: 1.5 } },
    { iso: "ca", style: { bottom: "20%", left: "12%", delay: 0.8 } },
    { iso: "br", style: { top: "65%", right: "14%", delay: 2.2 } },
    { iso: "fr", style: { top: "50%", left: "6%", delay: 1.2 } },
    { iso: "ar", style: { bottom: "15%", right: "10%", delay: 0.4 } },
  ];

  return (
    <div className="flex flex-col items-center justify-center text-center px-4 py-16 min-h-[70vh] relative overflow-hidden max-w-4xl mx-auto w-full">
      {/* Floating country flags */}
      {floatingFlags.map((flag, idx) => (
        <motion.div
          key={idx}
          style={{
            position: "absolute",
            ...flag.style,
          }}
          animate={{
            y: [0, -15, 0],
            x: [0, 8, 0],
            rotate: [0, 5, 0, -5, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: flag.style.delay
          }}
          className="h-10 w-16 relative overflow-hidden rounded-md border border-white/10 shadow-2xl opacity-20 hover:opacity-60 transition-opacity duration-300 pointer-events-none hidden md:block"
        >
          <img
            src={getFlagUrl(flag.iso)}
            alt="Floating Flag"
            className="w-full h-full object-cover"
          />
        </motion.div>
      ))}

      {/* Trophy silhouette/glow backdrop */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/5 rounded-full blur-3xl pointer-events-none z-0"></div>

      {/* Trophy Graphic */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="h-24 w-24 text-primary filter drop-shadow-[0_0_15px_rgba(209,232,35,0.45)] mb-8 relative z-10"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-primary">
          <path
            d="M12 2L13.8 6.2H18.2L14.6 8.8L16 13L12 10.4L8 13L9.4 8.8L5.8 6.2H10.2L12 2Z"
            fill="currentColor"
          />
          <path
            d="M6 7H18V15C18 18.3 15.3 21 12 21C8.7 21 6 18.3 6 15V7Z"
            fill="currentColor"
          />
          <path
            d="M10 21H14V23H10V21Z"
            fill="currentColor"
            opacity="0.6"
          />
        </svg>
      </motion.div>

      {/* Headline & Subheadline */}
      <div className="flex flex-col gap-4 relative z-10">
        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary text-glow flex items-center justify-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Interactive Sports Forecaster</span>
        </span>
        <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-white tracking-tight uppercase leading-tight max-w-3xl">
          Predict The FIFA <br />
          <span className="text-primary text-glow">World Cup 2026</span> Champion
        </h1>
        <p className="text-sm sm:text-lg text-brand-text-muted max-w-xl mx-auto leading-relaxed mt-2 font-medium">
          Can you predict every group ranking, wildcard third-place qualifiers, and run the entire knockout bracket to crown the next World Champion?
        </p>
      </div>

      {/* CTA Button */}
      <motion.div 
        className="mt-10 relative z-10"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.98 }}
      >
        <button
          onClick={onStart}
          className="flex items-center gap-2.5 bg-primary text-brand-bg px-10 py-5 rounded-full font-display font-black uppercase tracking-wider text-sm shadow-xl shadow-primary/25 hover:shadow-primary/45 transition-all cursor-pointer active:scale-95 text-glow"
        >
          <span>Start Predicting</span>
          <ArrowRight className="h-4 w-4 stroke-[2.5]" />
        </button>
      </motion.div>
    </div>
  );
}

// Wrapper component to provide Suspense context for useSearchParams
export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-brand-bg flex items-center justify-center text-white font-display text-sm font-bold uppercase tracking-wider">
        Loading Predictor...
      </div>
    }>
      <PredictionAppContent />
    </Suspense>
  );
}
