"use client";

import { usePredictionStore } from "../store/usePredictionStore";
import { getFlagUrl, ALL_TEAMS, Team } from "../data/teams";
import { Download, Share2, RotateCcw, Check, Sparkles, Move } from "lucide-react";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { toPng } from "html-to-image";
import confetti from "canvas-confetti";

export default function ResultsScreen() {
  const store = usePredictionStore();
  const { 
    knockoutMatches, 
    getMatchTeams, 
    getShareUrl, 
    resetPredictions,
    unlockedAchievements,
    isReadOnly 
  } = store;

  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleResize = () => {
      if (containerRef.current) {
        const parentWidth = containerRef.current.offsetWidth;
        const targetWidth = 1080;
        if (parentWidth < targetWidth) {
          setScale(parentWidth / targetWidth);
        } else {
          setScale(1);
        }
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const championName = knockoutMatches["final"];
  const finalTeams = getMatchTeams("final");
  const champion = finalTeams.teamA?.name === championName ? finalTeams.teamA : finalTeams.teamB;

  // --- RESOLVE BRACKET TEAMS ---
  const getWinner = (mid: string) => knockoutMatches[mid] || null;
  const getR32Teams = (mid: string) => {
    return store.getMatchTeamsForState(mid, store.groupRankings, store.bestThirds, knockoutMatches);
  };

  // Left Side
  const leftCol1 = [
    getR32Teams("r32-1").teamA, getR32Teams("r32-1").teamB,
    getR32Teams("r32-9").teamA, getR32Teams("r32-9").teamB,
    getR32Teams("r32-5").teamA, getR32Teams("r32-5").teamB,
    getR32Teams("r32-13").teamA, getR32Teams("r32-13").teamB,
    getR32Teams("r32-3").teamA, getR32Teams("r32-3").teamB,
    getR32Teams("r32-11").teamA, getR32Teams("r32-11").teamB,
    getR32Teams("r32-7").teamA, getR32Teams("r32-7").teamB,
    getR32Teams("r32-15").teamA, getR32Teams("r32-15").teamB,
  ];
  const leftCol2 = [
    getWinner("r32-1"), getWinner("r32-9"),
    getWinner("r32-5"), getWinner("r32-13"),
    getWinner("r32-3"), getWinner("r32-11"),
    getWinner("r32-7"), getWinner("r32-15"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);
  const leftCol3 = [
    getWinner("r16-1"), getWinner("r16-5"),
    getWinner("r16-3"), getWinner("r16-7"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);
  const leftCol4 = [
    getWinner("qf-1"), getWinner("qf-3"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // Right Side
  const rightCol1 = [
    getR32Teams("r32-2").teamA, getR32Teams("r32-2").teamB,
    getR32Teams("r32-10").teamA, getR32Teams("r32-10").teamB,
    getR32Teams("r32-6").teamA, getR32Teams("r32-6").teamB,
    getR32Teams("r32-14").teamA, getR32Teams("r32-14").teamB,
    getR32Teams("r32-4").teamA, getR32Teams("r32-4").teamB,
    getR32Teams("r32-12").teamA, getR32Teams("r32-12").teamB,
    getR32Teams("r32-8").teamA, getR32Teams("r32-8").teamB,
    getR32Teams("r32-16").teamA, getR32Teams("r32-16").teamB,
  ];
  const rightCol2 = [
    getWinner("r32-2"), getWinner("r32-10"),
    getWinner("r32-6"), getWinner("r32-14"),
    getWinner("r32-4"), getWinner("r32-12"),
    getWinner("r32-8"), getWinner("r32-16"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);
  const rightCol3 = [
    getWinner("r16-2"), getWinner("r16-6"),
    getWinner("r16-4"), getWinner("r16-8"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);
  const rightCol4 = [
    getWinner("qf-2"), getWinner("qf-4"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  const leftFinalist = getWinner("sf-1") ? ALL_TEAMS.find(t => t.name === getWinner("sf-1")) : null;
  const rightFinalist = getWinner("sf-2") ? ALL_TEAMS.find(t => t.name === getWinner("sf-2")) : null;

  const leftR32Order = ["r32-1", "r32-9", "r32-5", "r32-13", "r32-3", "r32-11", "r32-7", "r32-15"];
  const rightR32Order = ["r32-2", "r32-10", "r32-6", "r32-14", "r32-4", "r32-12", "r32-8", "r32-16"];
  const leftR16Order = ["r16-1", "r16-5", "r16-3", "r16-7"];
  const rightR16Order = ["r16-2", "r16-6", "r16-4", "r16-8"];
  const leftQFOrder = ["qf-1", "qf-3"];
  const rightQFOrder = ["qf-2", "qf-4"];

  const finalistY = 563;
  const championY = 265;

  const thirdWinnerName = knockoutMatches["third-place"];
  const thirdTeams = getMatchTeams("third-place");
  const thirdWinner = thirdTeams.teamA?.name === thirdWinnerName ? thirdTeams.teamA : thirdTeams.teamB;

  const drawGlowPath = (fromY: number, toY: number, startX: number, endX: number) => {
    const midX = (startX + endX) / 2;
    return (
      <path
        d={`M ${startX} ${fromY} h ${midX - startX} v ${toY - fromY} h ${endX - midX}`}
        stroke="#D1E823"
        strokeWidth="2"
        fill="none"
        opacity="0.8"
        className="drop-shadow-[0_0_5px_rgba(209,232,35,0.6)]"
      />
    );
  };

  // Render Slot Pill in preview
  const renderPreviewSlot = (team: Team | null | undefined, x: number, y: number, align: "left" | "right" = "left", isWinner: boolean = false) => {
    let glowClass = "border-white/5 bg-[#182328]/60 text-white/40";
    if (team) {
      glowClass = isWinner 
        ? "border-primary bg-primary/[0.08] text-white shadow-[0_0_10px_rgba(209,232,35,0.2)]" 
        : "border-white/20 bg-[#182328]/95 text-white/80";
    }

    return (
      <div
        key={`${x}-${y}`}
        style={{
          position: "absolute",
          left: `${x}px`,
          top: `${y}px`,
          width: "80px",
          height: "34px",
        }}
        className={`flex items-center justify-between px-2 py-1 rounded-full border text-[9px] font-black uppercase tracking-wider select-none z-20 ${glowClass}`}
      >
        {align === "left" ? (
          <>
            {team ? (
              <>
                <img
                  src={getFlagUrl(team.iso)}
                  alt="Flag"
                  crossOrigin="anonymous"
                  className="h-3 w-4.5 object-cover rounded-[1px] border border-white/10"
                />
                <span className="truncate max-w-[40px] tracking-wide">{team.code}</span>
              </>
            ) : (
              <span className="text-white/20 italic font-bold">TBD</span>
            )}
          </>
        ) : (
          <>
            {team ? (
              <>
                <span className="truncate max-w-[40px] tracking-wide">{team.code}</span>
                <img
                  src={getFlagUrl(team.iso)}
                  alt="Flag"
                  crossOrigin="anonymous"
                  className="h-3 w-4.5 object-cover rounded-[1px] border border-white/10"
                />
              </>
            ) : (
              <span className="text-white/20 italic font-bold w-full text-right pr-0.5">TBD</span>
            )}
          </>
        )}
      </div>
    );
  };

  const r32Y = [250, 310, 370, 430, 490, 550, 610, 670, 730, 790, 850, 910, 970, 1030, 1090, 1150].map(y => y - 17 - 120); // Shift upwards to fit layout height
  const r16Y = [280, 400, 520, 640, 760, 880, 1000, 1120].map(y => y - 17 - 120);
  const qfY = [340, 580, 820, 1060].map(y => y - 17 - 120);
  const sfY = [460, 940].map(y => y - 17 - 120);

  const handleDownload = async () => {
    const el = document.getElementById("predictions-poster");
    if (!el) {
      alert("Poster elements could not be found. Please refresh.");
      return;
    }
    
    setIsExporting(true);
    
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.85 },
      colors: ["#D1E823", "#FFFFFF"],
    });

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const dataUrl = await toPng(el, {
        quality: 0.98,
        pixelRatio: 2.5,
        cacheBust: true,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
        },
      });

      const link = document.createElement("a");
      link.download = `world-cup-2026-${champion?.name.toLowerCase() || "predictions"}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to render the image. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = () => {
    const url = getShareUrl();
    navigator.clipboard.writeText(url)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch((err) => {
        console.error("Failed to copy link:", err);
        alert("Failed to copy link to clipboard. URL: " + url);
      });
  };

  return (
    <div className="flex flex-col items-center gap-10 w-full max-w-7xl mx-auto px-4 py-8 select-none">
      
      {/* Title */}
      <div className="text-center flex flex-col gap-2.5">
        <h2 className="font-display text-4xl md:text-5xl font-black uppercase tracking-tight text-glow text-primary">
          {isReadOnly ? "Shared Prediction" : "Prediction Completed"}
        </h2>
        <p className="text-xs text-brand-text-muted max-w-md mx-auto">
          {isReadOnly 
            ? "Inspect this user's path to the trophy below, or start a new prediction to crown your own champion!" 
            : "Review your full Round of 32 to Final bracket. Download your custom sports poster below!"}
        </p>
      </div>

      {/* Interactive Bracket Preview Label */}
      <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 px-3 py-1 rounded-full text-[10px] text-white/40 uppercase tracking-widest font-black">
        <Sparkles className="h-3 w-3 text-primary animate-pulse" />
        <span>Interactive Bracket Preview</span>
      </div>

      {/* GORGEOUS DOUBLE-SIDED BRACKET TREE PREVIEW (Directly matches the poster design) */}
      <div 
        ref={containerRef} 
        className="w-full flex justify-center rounded-3xl border border-white/5 bg-[#182328]/35 backdrop-blur-md shadow-2xl overflow-hidden relative"
        style={{
          height: `${1060 * scale}px`
        }}
      >
        <div 
          style={{
            width: "1080px",
            height: "1060px",
            position: "absolute",
            top: 0,
            left: "50%",
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: "top center",
            flexShrink: 0
          }}
          className="bg-brand-bg stadium-bg"
        >
          {/* Background Grid Pattern */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-[0.01]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px"
            }}
          ></div>

          {/* SVG Connector Lines */}
          <svg 
            className="absolute inset-0 z-10 pointer-events-none"
            width="1080" 
            height="1060"
            viewBox="0 0 1080 1060"
          >

            {/* Left Bracket Connections */}
            {[0, 2, 4, 6, 8, 10, 12, 14].map((i) => {
              const y1 = r32Y[i] + 17;
              const y2 = r32Y[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`l1-${i}`}
                  d={`M 100 ${y1} h 15 v ${y2 - y1} h -15 M 115 ${yc} h 15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            {[0, 2, 4, 6].map((i) => {
              const y1 = r16Y[i] + 17;
              const y2 = r16Y[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`l2-${i}`}
                  d={`M 210 ${y1} h 15 v ${y2 - y1} h -15 M 225 ${yc} h 15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            {[0, 2].map((i) => {
              const y1 = qfY[i] + 17;
              const y2 = qfY[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`l3-${i}`}
                  d={`M 320 ${y1} h 15 v ${y2 - y1} h -15 M 335 ${yc} h 15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            <path 
              d={`M 430 ${sfY[0] + 17} h 10 v ${580 - (sfY[0] + 17)} h 10`} 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="1.5" 
              fill="none" 
            />
            <path 
              d={`M 430 ${sfY[1] + 17} h 10 v ${580 - (sfY[1] + 17)} h 10`} 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="1.5" 
              fill="none" 
            />
            {/* Final Left -> Winner */}
            <path 
              d={`M 530 ${finalistY + 17} h 10 V ${championY}`} 
              stroke="#D1E823" 
              strokeWidth="2" 
              fill="none" 
              opacity="0.35"
            />

            {/* Right Bracket Connections */}
            {[0, 2, 4, 6, 8, 10, 12, 14].map((i) => {
              const y1 = r32Y[i] + 17;
              const y2 = r32Y[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`r1-${i}`}
                  d={`M 980 ${y1} h -15 v ${y2 - y1} h 15 M 965 ${yc} h -15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            {[0, 2, 4, 6].map((i) => {
              const y1 = r16Y[i] + 17;
              const y2 = r16Y[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`r2-${i}`}
                  d={`M 870 ${y1} h -15 v ${y2 - y1} h 15 M 855 ${yc} h -15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            {[0, 2].map((i) => {
              const y1 = qfY[i] + 17;
              const y2 = qfY[i+1] + 17;
              const yc = (y1 + y2) / 2;
              return (
                <path 
                  key={`r3-${i}`}
                  d={`M 760 ${y1} h -15 v ${y2 - y1} h 15 M 745 ${yc} h -15`} 
                  stroke="rgba(255,255,255,0.08)" 
                  strokeWidth="1.5" 
                  fill="none" 
                />
              );
            })}
            <path 
              d={`M 650 ${sfY[0] + 17} h -10 v ${580 - (sfY[0] + 17)} h -10`} 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="1.5" 
              fill="none" 
            />
            <path 
              d={`M 650 ${sfY[1] + 17} h -10 v ${580 - (sfY[1] + 17)} h -10`} 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="1.5" 
              fill="none" 
            />
            {/* Final Right -> Winner */}
            <path 
              d={`M 550 ${finalistY + 17} h -10 V ${championY}`} 
              stroke="#D1E823" 
              strokeWidth="2" 
              fill="none" 
              opacity="0.35"
            />

            {/* Glowing Active Path Indicators */}
            {(() => {
              const paths: React.ReactNode[] = [];

              // --- LEFT SIDE GLOW PATHS ---
              for (let i = 0; i < 8; i++) {
                const mid = leftR32Order[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = leftCol1[2 * i];
                  const lower = leftCol1[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (r32Y[2 * i] + 17) : (r32Y[2 * i + 1] + 17);
                  const toY = r16Y[i] + 17;
                  paths.push(<React.Fragment key={`glow-l1-${i}`}>{drawGlowPath(fromY, toY, 100, 130)}</React.Fragment>);
                }
              }
              for (let i = 0; i < 4; i++) {
                const mid = leftR16Order[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = leftCol2[2 * i];
                  const lower = leftCol2[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (r16Y[2 * i] + 17) : (r16Y[2 * i + 1] + 17);
                  const toY = qfY[i] + 17;
                  paths.push(<React.Fragment key={`glow-l2-${i}`}>{drawGlowPath(fromY, toY, 210, 240)}</React.Fragment>);
                }
              }
              for (let i = 0; i < 2; i++) {
                const mid = leftQFOrder[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = leftCol3[2 * i];
                  const lower = leftCol3[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (qfY[2 * i] + 17) : (qfY[2 * i + 1] + 17);
                  const toY = sfY[i] + 17;
                  paths.push(<React.Fragment key={`glow-l3-${i}`}>{drawGlowPath(fromY, toY, 320, 350)}</React.Fragment>);
                }
              }
              {
                const winner = getWinner("sf-1");
                if (winner) {
                  const upper = leftCol4[0];
                  const lower = leftCol4[1];
                  const fromY = (winner === upper?.name) ? (sfY[0] + 17) : (sfY[1] + 17);
                  const toY = finalistY + 17;
                  paths.push(<React.Fragment key="glow-l-sf">{drawGlowPath(fromY, toY, 430, 450)}</React.Fragment>);
                }
              }
              if (championName && leftFinalist && championName === leftFinalist.name) {
                paths.push(
                  <path
                    key="glow-l-final"
                    d={`M 530 ${finalistY + 17} h 10 V ${championY}`}
                    stroke="#D1E823"
                    strokeWidth="2.5"
                    fill="none"
                    opacity="0.95"
                    className="drop-shadow-[0_0_8px_rgba(209,232,35,0.8)]"
                  />
                );
              }

              // --- RIGHT SIDE GLOW PATHS ---
              for (let i = 0; i < 8; i++) {
                const mid = rightR32Order[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = rightCol1[2 * i];
                  const lower = rightCol1[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (r32Y[2 * i] + 17) : (r32Y[2 * i + 1] + 17);
                  const toY = r16Y[i] + 17;
                  paths.push(<React.Fragment key={`glow-r1-${i}`}>{drawGlowPath(fromY, toY, 980, 950)}</React.Fragment>);
                }
              }
              for (let i = 0; i < 4; i++) {
                const mid = rightR16Order[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = rightCol2[2 * i];
                  const lower = rightCol2[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (r16Y[2 * i] + 17) : (r16Y[2 * i + 1] + 17);
                  const toY = qfY[i] + 17;
                  paths.push(<React.Fragment key={`glow-r2-${i}`}>{drawGlowPath(fromY, toY, 870, 840)}</React.Fragment>);
                }
              }
              for (let i = 0; i < 2; i++) {
                const mid = rightQFOrder[i];
                const winner = getWinner(mid);
                if (winner) {
                  const upper = rightCol3[2 * i];
                  const lower = rightCol3[2 * i + 1];
                  const fromY = (winner === upper?.name) ? (qfY[2 * i] + 17) : (qfY[2 * i + 1] + 17);
                  const toY = sfY[i] + 17;
                  paths.push(<React.Fragment key={`glow-r3-${i}`}>{drawGlowPath(fromY, toY, 760, 730)}</React.Fragment>);
                }
              }
              {
                const winner = getWinner("sf-2");
                if (winner) {
                  const upper = rightCol4[0];
                  const lower = rightCol4[1];
                  const fromY = (winner === upper?.name) ? (sfY[0] + 17) : (sfY[1] + 17);
                  const toY = finalistY + 17;
                  paths.push(<React.Fragment key="glow-r-sf">{drawGlowPath(fromY, toY, 650, 630)}</React.Fragment>);
                }
              }
              if (championName && rightFinalist && championName === rightFinalist.name) {
                paths.push(
                  <path
                    key="glow-r-final"
                    d={`M 550 ${finalistY + 17} h -10 V ${championY}`}
                    stroke="#D1E823"
                    strokeWidth="2.5"
                    fill="none"
                    opacity="0.95"
                    className="drop-shadow-[0_0_8px_rgba(209,232,35,0.8)]"
                  />
                );
              }

              return paths;
            })()}
          </svg>

          {/* Left Slots */}
          {leftCol1.map((team, idx) => renderPreviewSlot(team, 20, r32Y[idx], "left", leftCol2[Math.floor(idx/2)]?.name === team?.name))}
          {leftCol2.map((team, idx) => renderPreviewSlot(team, 130, r16Y[idx], "left", leftCol3[Math.floor(idx/2)]?.name === team?.name))}
          {leftCol3.map((team, idx) => renderPreviewSlot(team, 240, qfY[idx], "left", leftCol4[Math.floor(idx/2)]?.name === team?.name))}
          {leftCol4.map((team, idx) => renderPreviewSlot(team, 350, sfY[idx], "left", leftFinalist?.name === team?.name))}

          {/* Right Slots */}
          {rightCol1.map((team, idx) => renderPreviewSlot(team, 980, r32Y[idx], "right", rightCol2[Math.floor(idx/2)]?.name === team?.name))}
          {rightCol2.map((team, idx) => renderPreviewSlot(team, 870, r16Y[idx], "right", rightCol3[Math.floor(idx/2)]?.name === team?.name))}
          {rightCol3.map((team, idx) => renderPreviewSlot(team, 760, qfY[idx], "right", rightCol4[Math.floor(idx/2)]?.name === team?.name))}
          {rightCol4.map((team, idx) => renderPreviewSlot(team, 650, sfY[idx], "right", rightFinalist?.name === team?.name))}

          {/* Finalists flanking the central trophy */}
          {renderPreviewSlot(leftFinalist, 450, finalistY, "left", championName === leftFinalist?.name)}
          {renderPreviewSlot(rightFinalist, 550, finalistY, "right", championName === rightFinalist?.name)}

          {/* Center Column with Winner & Gold Trophy & Third Place Playoff */}
          <div className="absolute top-[220px] left-[440px] w-[200px] h-[550px] flex flex-col items-center justify-between pointer-events-none z-10">
            {/* Winner */}
            <div className="text-center flex flex-col items-center mt-[-60px]">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-primary text-glow mb-2">
                Winner
              </span>
              {champion ? (
                <div className="flex flex-col items-center gap-2.5 bg-brand-dark border border-primary/45 rounded-2xl px-6 py-4.5 shadow-[0_0_20px_rgba(209,232,35,0.15)] w-[160px]">
                  <img
                    src={getFlagUrl(champion.iso)}
                    alt="Flag"
                    crossOrigin="anonymous"
                    className="h-7 w-11 object-cover rounded-[2px] border border-white/10"
                  />
                  <span className="font-display font-black text-base text-white tracking-tight uppercase truncate max-w-[130px]">
                    {champion.name}
                  </span>
                </div>
              ) : (
                <div className="border border-dashed border-white/10 rounded-2xl px-6 py-4 w-[160px] flex items-center justify-center bg-white/2">
                  <span className="font-display font-bold text-xs italic text-white/20 uppercase tracking-widest">
                    TBD
                  </span>
                </div>
              )}
            </div>

            {/* Gold Trophy SVGs */}
            <div className="relative w-36 h-36 mb-[-10px] filter drop-shadow-[0_0_15px_rgba(209,232,35,0.3)]">
              <img
                src="/trophy.png"
                alt="FIFA World Cup Trophy"
                crossOrigin="anonymous"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Third Place Playoff Card */}
            <div className="flex flex-col items-center gap-1.5 pointer-events-auto mt-2">
              <span className="text-[8px] font-black uppercase tracking-[0.25em] text-white/40">
                Third Place Playoff
              </span>
              <div className="flex items-center gap-2 bg-[#182328]/85 border border-white/10 rounded-full px-3 py-1.5 shadow-md">
                {/* Left Candidate */}
                {thirdTeams.teamA ? (
                  <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-wider select-none ${
                    thirdWinnerName === thirdTeams.teamA.name
                      ? "border-[#CD7F32] bg-[#CD7F32]/10 text-white"
                      : "border-white/5 bg-transparent text-white/40"
                  }`}>
                    <img
                      src={getFlagUrl(thirdTeams.teamA.iso)}
                      alt="Flag"
                      className="h-2.5 w-4 object-cover rounded-[1px] border border-white/10"
                    />
                    <span>{thirdTeams.teamA.code}</span>
                  </div>
                ) : (
                  <span className="text-white/20 text-[8px] italic font-bold">LSF1</span>
                )}

                <span className="text-[7px] text-white/30 font-bold uppercase">VS</span>

                {/* Right Candidate */}
                {thirdTeams.teamB ? (
                  <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[8px] font-black uppercase tracking-wider select-none ${
                    thirdWinnerName === thirdTeams.teamB.name
                      ? "border-[#CD7F32] bg-[#CD7F32]/10 text-white"
                      : "border-white/5 bg-transparent text-white/40"
                  }`}>
                    <span>{thirdTeams.teamB.code}</span>
                    <img
                      src={getFlagUrl(thirdTeams.teamB.iso)}
                      alt="Flag"
                      className="h-2.5 w-4 object-cover rounded-[1px] border border-white/10"
                    />
                  </div>
                ) : (
                  <span className="text-white/20 text-[8px] italic font-bold">LSF2</span>
                )}
              </div>

              {/* 3rd Place Winner */}
              {thirdWinner ? (
                <div className="flex items-center gap-1 text-primary text-[9px] font-black uppercase tracking-widest mt-0.5">
                  <span className="text-amber-600">🥉</span>
                  <span>3rd: {thirdWinner.name}</span>
                </div>
              ) : (
                <span className="text-white/20 text-[8px] font-medium italic">No prediction</span>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Primary Actions Grid */}
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-xl">
        <button
          onClick={handleDownload}
          disabled={isExporting || !champion}
          className="w-full flex items-center justify-center gap-2 bg-primary text-brand-bg disabled:bg-white/5 disabled:text-white/20 disabled:border-none py-4 rounded-full font-display font-extrabold uppercase tracking-wider text-xs shadow-lg shadow-primary/25 cursor-pointer hover:shadow-primary/45 transition-all active:scale-95 disabled:cursor-not-allowed"
        >
          <Download className="h-4 w-4" />
          <span>{isExporting ? "Rendering Poster..." : "Download PNG Poster"}</span>
        </button>

        <button
          onClick={handleCopyLink}
          disabled={!champion}
          className="w-full flex items-center justify-center gap-2 border border-white/10 hover:border-primary/30 bg-white/5 hover:bg-primary/5 text-white hover:text-primary py-4 rounded-full font-display font-extrabold uppercase tracking-wider text-xs transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {copied ? <Check className="h-4 w-4 text-primary" /> : <Share2 className="h-4 w-4" />}
          <span>{copied ? "Link Copied!" : "Copy Share Link"}</span>
        </button>
      </div>

      {/* Start Again / Make Own Button */}
      <div className="flex flex-col items-center gap-2 mt-2">
        <button
          onClick={resetPredictions}
          className="flex items-center gap-2 border border-white/5 hover:border-white/10 bg-white/[0.02] hover:bg-white/[0.04] text-white/50 hover:text-white px-8 py-3.5 rounded-full font-display font-bold uppercase tracking-wider text-xs transition-all cursor-pointer active:scale-95"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isReadOnly ? "Create Your Prediction" : "Start New Prediction"}</span>
        </button>
      </div>

    </div>
  );
}
