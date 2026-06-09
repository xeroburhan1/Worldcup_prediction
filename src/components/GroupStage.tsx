"use client";

import { usePredictionStore } from "../store/usePredictionStore";
import { TEAMS, getFlagUrl } from "../data/teams";
import { ChevronUp, ChevronDown, Trophy, ArrowRight } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

export default function GroupStage() {
  const { groupRankings, reorderGroup, setStep } = usePredictionStore();

  const groups = Object.keys(TEAMS);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <div className="flex flex-col items-center gap-12 w-full max-w-7xl mx-auto px-4 py-8">
      {/* Title section */}
      <div className="text-center flex flex-col gap-3 max-w-2xl">
        <h2 className="font-display text-3xl md:text-4xl font-black uppercase tracking-tight text-white">
          Step 1: <span className="text-primary">Group Stage</span> Predictions
        </h2>
        <p className="text-sm text-brand-text-muted">
          Rank the teams in all 12 groups. Click the arrows to swap positions. 
          The top 2 teams (🥇 & 🥈) automatically qualify, and the 3rd place team (🥉) goes to the wildcard pool.
        </p>
      </div>

      {/* Grid of Groups */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full"
      >
        {groups.map((groupId) => {
          const orderedTeamNames = groupRankings[groupId] || [];
          
          return (
            <motion.div
              key={groupId}
              variants={itemVariants}
              className="glass-card rounded-2xl overflow-hidden border border-white/5 shadow-xl flex flex-col"
            >
              {/* Group Header */}
              <div className="bg-brand-dark/80 px-5 py-3.5 border-b border-white/5 flex items-center justify-between">
                <span className="font-display font-black text-lg text-white tracking-wide">
                  GROUP {groupId}
                </span>
                <span className="text-[10px] uppercase font-bold text-primary tracking-widest px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20">
                  Interactive
                </span>
              </div>

              {/* Group Teams List */}
              <div className="p-4 flex flex-col gap-2.5 flex-1 bg-brand-dark/20">
                {orderedTeamNames.map((teamName, index) => {
                  const team = TEAMS[groupId].find((t) => t.name === teamName);
                  if (!team) return null;

                  const isFirst = index === 0;
                  const isSecond = index === 1;
                  const isThird = index === 2;
                  const isFourth = index === 3;
                  
                  // Styling based on rank position
                  let borderClass = "border-white/5";
                  let bgClass = "bg-white/2";
                  let rankBadge = "4th";
                  let rankBadgeColor = "text-white/30 bg-white/5";

                  if (isFirst) {
                    borderClass = "border-primary/45 shadow-sm shadow-primary/5";
                    bgClass = "bg-primary/[0.03]";
                    rankBadge = "1st";
                    rankBadgeColor = "bg-primary text-brand-bg font-extrabold shadow-sm shadow-primary/20";
                  } else if (isSecond) {
                    borderClass = "border-white/20";
                    bgClass = "bg-white/[0.04]";
                    rankBadge = "2nd";
                    rankBadgeColor = "bg-white text-brand-bg font-extrabold";
                  } else if (isThird) {
                    borderClass = "border-amber-500/20";
                    bgClass = "bg-amber-500/[0.01]";
                    rankBadge = "3rd";
                    rankBadgeColor = "bg-amber-500/20 text-amber-400 border border-amber-500/30";
                  } else if (isFourth) {
                    bgClass = "bg-black/20 opacity-50";
                  }

                  return (
                    <motion.div
                      layout
                      key={teamName}
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      className={`flex items-center justify-between p-3 rounded-xl border ${borderClass} ${bgClass} transition-colors duration-200`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Rank Badge */}
                        <div className={`h-6 w-9 rounded-md flex items-center justify-center font-display text-[11px] font-bold ${rankBadgeColor}`}>
                          {isFirst ? "🥇" : isSecond ? "🥈" : isThird ? "🥉" : "4th"}
                        </div>

                        {/* Flag and Name */}
                        <div className="flex items-center gap-2.5">
                          <div className="h-5 w-7 relative overflow-hidden rounded-[3px] border border-white/10 shadow-sm">
                            <Image
                              src={getFlagUrl(team.iso)}
                              alt={`${team.name} Flag`}
                              fill
                              sizes="30px"
                              className="object-cover"
                              unoptimized
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-display font-bold text-xs text-white tracking-wide">
                              {team.name}
                            </span>
                            <span className="text-[9px] text-white/40 font-medium">
                              FIFA Rank #{team.ranking}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Rank Action Controls */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => reorderGroup(groupId, teamName, "up")}
                          disabled={index === 0}
                          className="p-1 rounded-md bg-white/5 border border-white/5 text-white/50 hover:text-primary hover:bg-primary/10 hover:border-primary/20 disabled:opacity-20 disabled:hover:bg-white/5 disabled:hover:text-white/50 disabled:hover:border-white/5 transition-all cursor-pointer disabled:cursor-not-allowed"
                          title="Move Up"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => reorderGroup(groupId, teamName, "down")}
                          disabled={index === 3}
                          className="p-1 rounded-md bg-white/5 border border-white/5 text-white/50 hover:text-primary hover:bg-primary/10 hover:border-primary/20 disabled:opacity-20 disabled:hover:bg-white/5 disabled:hover:text-white/50 disabled:hover:border-white/5 transition-all cursor-pointer disabled:cursor-not-allowed"
                          title="Move Down"
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Advancement Button */}
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setStep(2)}
        className="mt-4 flex items-center gap-2 bg-primary text-brand-bg px-8 py-4 rounded-full font-display font-extrabold uppercase tracking-wider text-sm shadow-lg shadow-primary/25 cursor-pointer hover:shadow-primary/40 transition-all active:scale-95"
      >
        <span>Advance to Best 3rds</span>
        <ArrowRight className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
