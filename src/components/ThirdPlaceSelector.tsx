"use client";

import { usePredictionStore } from "../store/usePredictionStore";
import { getFlagUrl } from "../data/teams";
import { Check, X, ArrowRight, ArrowLeft } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function ThirdPlaceSelector() {
  const { 
    getThirdPlaceCandidates, 
    toggleThirdPlaceTeam, 
    bestThirds, 
    setStep 
  } = usePredictionStore();

  const candidates = getThirdPlaceCandidates();

  // Separate candidates into selected (qualified) and unselected (eliminated)
  const qualifiedTeams = candidates.filter((c) => c.selected);
  const eliminatedTeams = candidates.filter((c) => !c.selected);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 }
    }
  };

  const itemVariants = {
    hidden: { scale: 0.95, opacity: 0 },
    show: { scale: 1, opacity: 1 }
  };

  return (
    <div className="flex flex-col items-center gap-12 w-full max-w-5xl mx-auto px-4 py-8">
      {/* Title block */}
      <div className="text-center flex flex-col gap-3 max-w-2xl">
        <h2 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
          Step 2: <span className="text-primary">Best 3rd Place</span> Selection
        </h2>
        <p className="text-sm text-brand-text-muted">
          Under the 48-team format, the **best 8 third-place teams** qualify for the Round of 32. 
          We have pre-selected the top 8 based on FIFA rank, but you can manually customize who advances.
        </p>
      </div>

      {/* Progress counter */}
      <div className="flex items-center gap-4 bg-brand-dark/60 border border-white/5 rounded-2xl px-6 py-3 shadow-lg">
        <span className="text-xs uppercase font-bold tracking-widest text-brand-text-muted">
          Qualified Status:
        </span>
        <div className="flex items-baseline gap-1">
          <span className="font-display font-black text-2xl text-primary">{bestThirds.length}</span>
          <span className="font-display font-bold text-white/40">/</span>
          <span className="font-display font-bold text-white/60">8 Selected</span>
        </div>
      </div>

      {/* Matrix display */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full"
      >
        {candidates.map(({ team, selected }) => {
          return (
            <motion.div
              key={team.name}
              variants={itemVariants}
              onClick={() => toggleThirdPlaceTeam(team.name)}
              whileHover={{ y: -2 }}
              className={`glass-card rounded-xl p-4 border transition-all duration-300 cursor-pointer select-none flex flex-col justify-between gap-4 relative overflow-hidden ${
                selected 
                  ? "border-primary/45 bg-primary/[0.02] shadow-md shadow-primary/5" 
                  : "border-white/5 bg-white/[0.01] hover:border-white/10 opacity-70 hover:opacity-100"
              }`}
            >
              {/* Badge indicator */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-wider text-white/40">
                  Group {team.group} 3rd
                </span>
                <div className={`h-5 w-5 rounded-full flex items-center justify-center ${
                  selected 
                    ? "bg-primary text-brand-bg shadow-sm shadow-primary/20" 
                    : "bg-white/5 text-white/20 border border-white/5"
                }`}>
                  {selected ? <Check className="h-3 w-3 stroke-[3]" /> : <X className="h-3 w-3" />}
                </div>
              </div>

              {/* Main Team Info */}
              <div className="flex items-center gap-3">
                <div className="h-6 w-9 relative overflow-hidden rounded-[3px] border border-white/10 shadow-sm">
                  <Image
                    src={getFlagUrl(team.iso)}
                    alt={`${team.name} Flag`}
                    fill
                    sizes="40px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-sm text-white tracking-wide">
                    {team.name}
                  </span>
                  <span className="text-[10px] text-white/40">
                    FIFA Rank #{team.ranking}
                  </span>
                </div>
              </div>

              {/* Status footer inside card */}
              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className={selected ? "text-primary" : "text-white/30"}>
                  {selected ? "Advancing" : "Eliminated"}
                </span>
                <span className="text-white/20">
                  Click to Toggle
                </span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Navigation actions */}
      <div className="flex items-center gap-4 mt-4">
        <button
          onClick={() => setStep(1)}
          className="flex items-center gap-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-full font-display font-bold uppercase tracking-wider text-xs transition-all cursor-pointer active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Groups</span>
        </button>
        
        <button
          onClick={() => setStep(3)}
          disabled={bestThirds.length !== 8}
          className="flex items-center gap-2 bg-primary text-brand-bg disabled:bg-white/5 disabled:text-white/25 disabled:border disabled:border-white/5 disabled:shadow-none px-8 py-3.5 rounded-full font-display font-extrabold uppercase tracking-wider text-xs shadow-lg shadow-primary/25 disabled:cursor-not-allowed hover:shadow-primary/40 transition-all cursor-pointer active:scale-95"
        >
          <span>Start Knockouts</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
