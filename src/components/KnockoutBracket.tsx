"use client";

import { usePredictionStore } from "../store/usePredictionStore";
import { KNOCKOUT_CONFIG, isLeftMatch } from "../data/bracket";
import { getFlagUrl } from "../data/teams";
import { ArrowLeft, ArrowRight, Check, Trophy, ShieldAlert } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

export default function KnockoutBracket() {
  const { 
    step, 
    setStep, 
    knockoutMatches, 
    predictMatch, 
    getMatchTeams, 
    isStepCompleted,
    isReadOnly
  } = usePredictionStore();

  // Mapping step numbers to rounds
  const roundMap: Record<number, { name: string; title: string; desc: string }> = {
    3: { name: "r32", title: "Round of 32", desc: "16 Matches — Select your winners to advance them to the Round of 16." },
    4: { name: "r16", title: "Round of 16", desc: "8 Matches — The path to the trophy narrows. Select who enters the Quarter-Finals." },
    5: { name: "qf", title: "Quarter-Finals", desc: "4 Matches — High-stakes stadium matchups. Choose your Semi-Finalists." },
    6: { name: "sf", title: "Semi-Finals", desc: "2 Matches — The final four battle for a place in the Grand Final." },
    7: { name: "third", title: "Third Place Playoff", desc: "Optional prediction — Who will claim the bronze medal?" },
    8: { name: "final", title: "Grand Final", desc: "The ultimate clash — Crown the FIFA World Cup 2026 Champion." },
  };

  const currentRound = roundMap[step];
  if (!currentRound) return null;

  const matchesInRound = KNOCKOUT_CONFIG.filter((m) => m.round === currentRound.name);

  // Tabs for switching between rounds (only allow clicking if previous round is complete)
  const roundTabs = [
    { label: "R32", stepNum: 3 },
    { label: "R16", stepNum: 4 },
    { label: "QF", stepNum: 5 },
    { label: "SF", stepNum: 6 },
    { label: "3rd Place", stepNum: 7 },
    { label: "Final", stepNum: 8 },
  ];

  const handlePredict = (matchId: string, winnerName: string) => {
    if (isReadOnly) return;
    predictMatch(matchId, winnerName);
    
    // Automatically check if the current round is fully completed.
    // If so, and this was the last match predicted in this round, we can show a nice hover or transition.
    // We don't force step jump automatically so the user can review their choices, 
    // but we highlight the "Next Step" button!
  };

  const canNavigateToTab = (targetStep: number) => {
    if (isReadOnly) return true; // Let them click around in read-only shared view
    if (targetStep === 3) return true;
    
    // Check if the step before it is completed
    const store = usePredictionStore.getState();
    if (targetStep === 4) return store.isStepCompleted(3);
    if (targetStep === 5) return store.isStepCompleted(4);
    if (targetStep === 6) return store.isStepCompleted(5);
    if (targetStep === 7) return store.isStepCompleted(6); // Third place depends on SF completion
    if (targetStep === 8) return store.isStepCompleted(6); // Final depends on SF completion
    
    return false;
  };

  // Determine back/next step navigation
  const prevStepNum = step === 3 ? 2 : step - 1;
  
  // Next button is disabled if current round (except optional third place) is not complete
  const isNextDisabled = !isStepCompleted(step) && step !== 7;

  return (
    <div className="flex flex-col items-center gap-10 w-full max-w-7xl mx-auto px-4 py-8">
      
      {/* Title & Navigation Tabs */}
      <div className="flex flex-col items-center gap-6 w-full max-w-3xl text-center">
        <div className="flex flex-wrap justify-center gap-2 bg-brand-dark/40 border border-white/5 p-1.5 rounded-full shadow-lg">
          {roundTabs.map((tab) => {
            const active = step === tab.stepNum;
            const clickable = canNavigateToTab(tab.stepNum);
            
            return (
              <button
                key={tab.label}
                disabled={!clickable}
                onClick={() => setStep(tab.stepNum)}
                className={`rounded-full px-4 py-1.5 font-display text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  active 
                    ? "bg-primary text-brand-bg shadow-sm shadow-primary/20" 
                    : clickable 
                    ? "text-white/80 hover:text-white hover:bg-white/5" 
                    : "text-white/20 cursor-not-allowed"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
            {currentRound.title}
          </h2>
          <p className="text-sm text-brand-text-muted">
            {currentRound.desc}
          </p>
        </div>
      </div>

      {/* Grid of Matches */}
      <div className={
        currentRound.name === 'final' || currentRound.name === 'third'
          ? "grid grid-cols-1 gap-6 w-full max-w-md mx-auto"
          : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full"
      }>
        <AnimatePresence mode="wait">
          {matchesInRound.map((match) => {
            const { teamA, teamB, labelA, labelB } = getMatchTeams(match.id);
            const winner = knockoutMatches[match.id];
            
            const isPredictable = teamA !== null && teamB !== null;
            const leftSide = isLeftMatch(match.id);

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`glass-card rounded-2xl overflow-hidden border flex flex-col relative ${
                  isPredictable 
                    ? winner 
                      ? "border-primary/20 bg-brand-dark/45" 
                      : "border-white/10 hover:border-white/20 bg-brand-dark/30" 
                    : "border-white/5 bg-brand-dark/10 opacity-60"
                }`}
              >
                {/* Match Header Badge */}
                <div className="bg-brand-dark/80 px-4 py-2 border-b border-white/5 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-white/40">
                  <span>Match {match.id.replace("r32-", "").replace("r16-", "").replace("qf-", "").replace("sf-", "")}</span>
                  <span className="text-primary/70">{leftSide ? "Left Bracket" : "Right Bracket"}</span>
                </div>

                {/* Match Teams */}
                <div className="p-4 flex flex-col gap-2.5">
                  {/* Team A */}
                  <div
                    onClick={() => isPredictable && teamA && handlePredict(match.id, teamA.name)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all select-none ${
                      isPredictable 
                        ? winner === teamA?.name
                          ? "border-primary bg-primary/[0.04] text-white cursor-pointer shadow-sm shadow-primary/10"
                          : "border-white/5 bg-white/[0.02] text-white/60 hover:bg-white/[0.04] hover:text-white cursor-pointer"
                        : "border-transparent bg-transparent text-white/25 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {teamA ? (
                        <>
                          <div className="h-5 w-7 relative overflow-hidden rounded-[3px] border border-white/10 shadow-sm">
                            <Image
                              src={getFlagUrl(teamA.iso)}
                              alt={`${teamA.name} Flag`}
                              fill
                              sizes="30px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-display font-bold text-xs tracking-wide">{teamA.name}</span>
                            <span className="text-[9px] text-white/30 font-medium">Rank #{teamA.ranking}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="h-5 w-7 bg-white/5 border border-dashed border-white/10 rounded-[3px]"></div>
                          <span className="font-display text-xs italic tracking-wider text-white/20">
                            {labelA}
                          </span>
                        </div>
                      )}
                    </div>
                    {winner === teamA?.name && (
                      <div className="h-5 w-5 rounded-full bg-primary text-brand-bg flex items-center justify-center shadow-sm shadow-primary/35">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* VS Divider */}
                  <div className="flex items-center justify-center">
                    <span className="text-[10px] font-black tracking-widest text-white/20 uppercase bg-brand-dark px-3 py-0.5 rounded-full border border-white/5">
                      VS
                    </span>
                  </div>

                  {/* Team B */}
                  <div
                    onClick={() => isPredictable && teamB && handlePredict(match.id, teamB.name)}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all select-none ${
                      isPredictable 
                        ? winner === teamB?.name
                          ? "border-primary bg-primary/[0.04] text-white cursor-pointer shadow-sm shadow-primary/10"
                          : "border-white/5 bg-white/[0.02] text-white/60 hover:bg-white/[0.04] hover:text-white cursor-pointer"
                        : "border-transparent bg-transparent text-white/25 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {teamB ? (
                        <>
                          <div className="h-5 w-7 relative overflow-hidden rounded-[3px] border border-white/10 shadow-sm">
                            <Image
                              src={getFlagUrl(teamB.iso)}
                              alt={`${teamB.name} Flag`}
                              fill
                              sizes="30px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-display font-bold text-xs tracking-wide">{teamB.name}</span>
                            <span className="text-[9px] text-white/30 font-medium">Rank #{teamB.ranking}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="h-5 w-7 bg-white/5 border border-dashed border-white/10 rounded-[3px]"></div>
                          <span className="font-display text-xs italic tracking-wider text-white/20">
                            {labelB}
                          </span>
                        </div>
                      )}
                    </div>
                    {winner === teamB?.name && (
                      <div className="h-5 w-5 rounded-full bg-primary text-brand-bg flex items-center justify-center shadow-sm shadow-primary/35">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Match Footer */}
                {isPredictable && (
                  <div className="bg-brand-dark/20 px-4 py-2.5 border-t border-white/5 flex items-center justify-between text-[9px] text-white/40 font-bold uppercase tracking-wider">
                    <span>Winner advances</span>
                    <ArrowRight className="h-3 w-3 text-primary/60" />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center gap-4 mt-6">
        <button
          onClick={() => setStep(prevStepNum)}
          className="flex items-center gap-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-full font-display font-bold uppercase tracking-wider text-xs transition-all cursor-pointer active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <button
          onClick={() => {
            // If we are at the Grand Final (step 8) and finished, advance to results (step 9)
            // If we are at SF (step 6), go to Third Place (step 7) or skip to Final (step 8).
            // Let's follow: SF (6) -> Third Place (7) -> Final (8) -> Results (9).
            if (step === 8) {
              setStep(9);
            } else {
              setStep(step + 1);
            }
          }}
          disabled={isNextDisabled}
          className="flex items-center gap-2 bg-primary text-brand-bg disabled:bg-white/5 disabled:text-white/25 disabled:border disabled:border-white/5 disabled:shadow-none px-8 py-3.5 rounded-full font-display font-extrabold uppercase tracking-wider text-xs shadow-lg shadow-primary/25 disabled:cursor-not-allowed hover:shadow-primary/40 transition-all cursor-pointer active:scale-95"
        >
          <span>{step === 8 ? "View Results" : "Next Round"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
}
