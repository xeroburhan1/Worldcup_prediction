"use client";

import { usePredictionStore, ACHIEVEMENTS } from "../store/usePredictionStore";
import { X, Lock, CheckCircle, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AchievementsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Achievements({ isOpen, onClose }: AchievementsProps) {
  const { unlockedAchievements } = usePredictionStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-brand-bg border-l border-white/10 p-6 shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/5">
                <div className="flex flex-col">
                  <h3 className="font-display font-black text-xl text-white uppercase tracking-tight">
                    Prediction Badges
                  </h3>
                  <span className="text-xs text-brand-text-muted">
                    Unlock achievements by forecasting the tournament.
                  </span>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-white/5 text-white/50 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Badges List */}
              <div className="mt-6 flex flex-col gap-4">
                {ACHIEVEMENTS.map((badge) => {
                  const isUnlocked = unlockedAchievements.includes(badge.id);

                  return (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-2xl border transition-all duration-300 flex items-start gap-4 relative overflow-hidden ${
                        isUnlocked
                          ? "border-primary/30 bg-primary/[0.02] shadow-sm shadow-primary/5"
                          : "border-white/5 bg-white/[0.01] opacity-65"
                      }`}
                    >
                      {/* Left Badge Circle Icon */}
                      <div
                        className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl border transition-all ${
                          isUnlocked
                            ? "bg-primary/15 border-primary/30 text-glow"
                            : "bg-white/5 border-white/5 text-white/30"
                        }`}
                      >
                        {badge.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col gap-0.5">
                        <span
                          className={`font-display font-bold text-sm tracking-wide ${
                            isUnlocked ? "text-primary text-glow" : "text-white/60"
                          }`}
                        >
                          {badge.title}
                        </span>
                        <p className="text-xs text-white/40 leading-relaxed max-w-[280px]">
                          {badge.description}
                        </p>
                      </div>

                      {/* Lock / Check Icon */}
                      <div className="absolute right-4 top-4">
                        {isUnlocked ? (
                          <CheckCircle className="h-5 w-5 text-primary stroke-[2.5]" />
                        ) : (
                          <Lock className="h-4 w-4 text-white/20" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-white/5 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-bold text-white/40 uppercase tracking-wider">
                <span>Total Unlocked:</span>
                <span className="text-primary font-black text-sm">{unlockedAchievements.length} / 3</span>
              </div>
              <button
                onClick={onClose}
                className="w-full bg-white/5 border border-white/5 hover:bg-white/10 text-white font-display font-bold uppercase tracking-wider text-xs py-3.5 rounded-full transition-all cursor-pointer"
              >
                Close Panel
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
