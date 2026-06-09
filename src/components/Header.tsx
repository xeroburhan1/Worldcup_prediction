"use client";

import Image from "next/image";
import { usePredictionStore } from "../store/usePredictionStore";
import { Trophy, RotateCcw, Zap, Award } from "lucide-react";
import { ALL_TEAMS, TEAMS } from "../data/teams";
import { KNOCKOUT_CONFIG } from "../data/bracket";

interface HeaderProps {
  onShowAchievements: () => void;
}

export default function Header({ onShowAchievements }: HeaderProps) {
  const { 
    step, 
    setStep, 
    resetPredictions, 
    unlockedAchievements, 
    groupRankings, 
    bestThirds, 
    knockoutMatches,
    isReadOnly 
  } = usePredictionStore();

  const stepsList = [
    { label: "Group Stage", stepNum: 1 },
    { label: "Best 3rds", stepNum: 2 },
    { label: "Round of 32", stepNum: 3 },
    { label: "Round of 16", stepNum: 4 },
    { label: "Quarter-Finals", stepNum: 5 },
    { label: "Semi-Finals", stepNum: 6 },
    { label: "Finals", stepNum: 8 }, // Combine Final/Third-Place into "Finals"
  ];

  // Helper to check if a step is accessible (meaning all previous steps are completed)
  const isStepClickable = (targetStep: number) => {
    if (isReadOnly) return false;
    if (targetStep === 1) return true;
    
    const store = usePredictionStore.getState();
    // Allow clicking if the step before it is completed
    if (targetStep === 2) return store.isStepCompleted(1);
    if (targetStep === 3) return store.isStepCompleted(2);
    if (targetStep === 4) return store.isStepCompleted(3);
    if (targetStep === 5) return store.isStepCompleted(4);
    if (targetStep === 6) return store.isStepCompleted(5);
    if (targetStep === 8) return store.isStepCompleted(6);
    
    return false;
  };

  // Helper to handle auto-fill predictions for testing and quick brackets
  const handleAutoFill = () => {
    if (isReadOnly) return;
    if (!confirm("This will overwrite your current predictions. Auto-fill entire tournament?")) return;

    const store = usePredictionStore.getState();
    
    // 1. Group Stage: Keep as default or randomize slightly
    const newGroupRankings = { ...store.groupRankings };
    // Just sort them (usually default is already sorted by FIFA strength)
    
    // 2. Best Thirds: Recompute default
    const candidates = Object.keys(newGroupRankings).map(gid => newGroupRankings[gid][2]);
    const sortedCandidates = candidates
      .map(name => ALL_TEAMS.find(t => t.name === name)!)
      .sort((a, b) => a.ranking - b.ranking);
    const newBestThirds = sortedCandidates.slice(0, 8).map(t => t.name);

    // 3. Knockout Stages: Run simulation from R32 up to Final based on higher FIFA rank
    const newKnockoutMatches: Record<string, string> = {};
    const rounds = ["r32", "r16", "qf", "sf", "third", "final"];

    rounds.forEach((round) => {
      const matches = KNOCKOUT_CONFIG.filter((m) => m.round === round);
      matches.forEach((match) => {
        // Calculate teams for this match using the temporary store state
        const { teamA, teamB } = store.getMatchTeamsForState(
          match.id,
          newGroupRankings,
          newBestThirds,
          newKnockoutMatches
        );
        if (teamA && teamB) {
          // Predict winner based on ranking (smaller rank is better, e.g. Rank 1 beats Rank 10)
          // Add a tiny bit of randomness for flavor! (e.g. 15% chance of upset)
          const isUpset = Math.random() < 0.15;
          const winner = isUpset 
            ? (teamA.ranking < teamB.ranking ? teamB : teamA)
            : (teamA.ranking < teamB.ranking ? teamA : teamB);
          newKnockoutMatches[match.id] = winner.name;
        }
      });
    });

    // Save to store
    usePredictionStore.setState({
      groupRankings: newGroupRankings,
      bestThirds: newBestThirds,
      isThirdsCustomized: true,
      knockoutMatches: newKnockoutMatches,
      step: 9, // Jump straight to results screen!
    });
    store.checkAchievements();
    store.saveToLocalStorage();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-brand-bg/85 py-4 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:gap-0">
        {/* Logo and App Title */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-44 relative">
            <Image 
              src="/dextrodevs.png" 
              alt="Dextro Devs Logo" 
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="h-6 w-px bg-white/20 hidden sm:block"></div>
          <div className="flex flex-col">
            <h1 className="font-display text-sm font-black uppercase tracking-wider text-primary">
              World Cup 2026
            </h1>
            <span className="text-[10px] text-white/50 uppercase tracking-widest -mt-1 font-semibold">
              Tournament Predictor
            </span>
          </div>
        </div>

        {/* Step Progress (Visible only when forecasting) */}
        {step > 0 && step < 9 && (
          <nav className="flex max-w-full items-center gap-1 overflow-x-auto px-2 pb-2 sm:pb-0">
            {stepsList.map((s, idx) => {
              const active = step === s.stepNum || (s.stepNum === 8 && step === 7);
              const clickable = isStepClickable(s.stepNum);
              return (
                <div key={s.label} className="flex items-center">
                  <button
                    onClick={() => clickable && setStep(s.stepNum)}
                    disabled={!clickable}
                    className={`rounded-full px-3 py-1 font-display text-xs font-bold transition-all whitespace-nowrap ${
                      active
                        ? "bg-primary text-brand-bg shadow-sm shadow-primary/30"
                        : clickable
                        ? "text-white hover:bg-white/10"
                        : "text-white/30 cursor-not-allowed"
                    }`}
                  >
                    {s.label}
                  </button>
                  {idx < stepsList.length - 1 && (
                    <span className="mx-1 text-white/20 text-xs">/</span>
                  )}
                </div>
              );
            })}
          </nav>
        )}

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {step > 0 && !isReadOnly && (
            <>
              <button
                onClick={handleAutoFill}
                title="Autofill Bracket"
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-display text-xs font-bold text-white transition-all hover:bg-white/10 hover:border-white/20 active:scale-95"
              >
                <Zap className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">Auto Fill</span>
              </button>
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to reset all predictions?")) {
                    resetPredictions();
                  }
                }}
                title="Reset Predictions"
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-display text-xs font-bold text-white transition-all hover:bg-red-500/20 hover:border-red-500/30 active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Reset</span>
              </button>
            </>
          )}

          {/* Badges and Achievements trigger */}
          <button
            onClick={onShowAchievements}
            className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 font-display text-xs font-black uppercase tracking-wider text-primary transition-all hover:bg-primary/20 active:scale-95"
          >
            <Award className="h-4 w-4" />
            <span>{unlockedAchievements.length} / 3 Badges</span>
          </button>
        </div>
      </div>
    </header>
  );
}
