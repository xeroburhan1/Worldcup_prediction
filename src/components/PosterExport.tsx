"use client";

import { usePredictionStore } from "../store/usePredictionStore";
import { getFlagUrl, ALL_TEAMS, Team } from "../data/teams";
import React from "react";

interface PosterExportProps {
  posterRef: React.RefObject<HTMLDivElement | null>;
}

export default function PosterExport({ posterRef }: PosterExportProps) {
  const store = usePredictionStore();
  const { knockoutMatches } = store;

  // 1. Resolve R32 Teams and Winners
  const getWinner = (mid: string) => knockoutMatches[mid] || null;
  
  const getR32Teams = (mid: string) => {
    return store.getMatchTeamsForState(mid, store.groupRankings, store.bestThirds, knockoutMatches);
  };

  // --- LEFT SIDE MAPPING ---
  // Col 1: R32 Left Teams (16 teams)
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

  // Col 2: R16 Left Teams (8 teams)
  const leftCol2 = [
    getWinner("r32-1"), getWinner("r32-9"),
    getWinner("r32-5"), getWinner("r32-13"),
    getWinner("r32-3"), getWinner("r32-11"),
    getWinner("r32-7"), getWinner("r32-15"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // Col 3: QF Left Teams (4 teams)
  const leftCol3 = [
    getWinner("r16-1"), getWinner("r16-5"),
    getWinner("r16-3"), getWinner("r16-7"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // Col 4: SF Left Teams (2 teams)
  const leftCol4 = [
    getWinner("qf-1"), getWinner("qf-3"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // --- RIGHT SIDE MAPPING ---
  // Col 1: R32 Right Teams (16 teams)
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

  // Col 2: R16 Right Teams (8 teams)
  const rightCol2 = [
    getWinner("r32-2"), getWinner("r32-10"),
    getWinner("r32-6"), getWinner("r32-14"),
    getWinner("r32-4"), getWinner("r32-12"),
    getWinner("r32-8"), getWinner("r32-16"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // Col 3: QF Right Teams (4 teams)
  const rightCol3 = [
    getWinner("r16-2"), getWinner("r16-6"),
    getWinner("r16-4"), getWinner("r16-8"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // Col 4: SF Right Teams (2 teams)
  const rightCol4 = [
    getWinner("qf-2"), getWinner("qf-4"),
  ].map(name => name ? ALL_TEAMS.find(t => t.name === name) : null);

  // --- CENTER FINALISTS & CHAMPION ---
  const leftFinalist = getWinner("sf-1") ? ALL_TEAMS.find(t => t.name === getWinner("sf-1")) : null;
  const rightFinalist = getWinner("sf-2") ? ALL_TEAMS.find(t => t.name === getWinner("sf-2")) : null;
  const championName = getWinner("final");
  const champion = championName ? ALL_TEAMS.find(t => t.name === championName) : null;

  const leftR32Order = ["r32-1", "r32-9", "r32-5", "r32-13", "r32-3", "r32-11", "r32-7", "r32-15"];
  const rightR32Order = ["r32-2", "r32-10", "r32-6", "r32-14", "r32-4", "r32-12", "r32-8", "r32-16"];
  const leftR16Order = ["r16-1", "r16-5", "r16-3", "r16-7"];
  const rightR16Order = ["r16-2", "r16-6", "r16-4", "r16-8"];
  const leftQFOrder = ["qf-1", "qf-3"];
  const rightQFOrder = ["qf-2", "qf-4"];

  const finalistY = 683;
  const championY = 390;

  const getMatchTeams = store.getMatchTeams;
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

  // --- RENDER SLOT PILL ---
  const renderSlot = (team: Team | null | undefined, x: number, y: number, align: "left" | "right" | "center" = "left", isWinner: boolean = false) => {
    let glowClass = "border-white/5 bg-[#182328]/60 text-white/40";
    if (team) {
      glowClass = isWinner 
        ? "border-primary bg-primary/[0.08] text-white shadow-[0_0_10px_rgba(209,232,35,0.2)]" 
        : "border-white/20 bg-[#182328]/95 text-white/80";
    }

    return (
      <div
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

  // Y centers for Left & Right Column 1 (R32)
  const r32Y = [250, 310, 370, 430, 490, 550, 610, 670, 730, 790, 850, 910, 970, 1030, 1090, 1150].map(y => y - 17); // Offset height half
  const r16Y = [280, 400, 520, 640, 760, 880, 1000, 1120].map(y => y - 17);
  const qfY = [340, 580, 820, 1060].map(y => y - 17);
  const sfY = [460, 940].map(y => y - 17);

  return (
    <div className="absolute left-[-9999px] top-[-9999px]">
      <div
        ref={posterRef}
        id="predictions-poster"
        style={{
          width: "1080px",
          height: "1350px",
          backgroundColor: "#10191C",
          position: "relative",
          overflow: "hidden",
        }}
        className="flex flex-col justify-between p-14"
      >
        {/* Custom sports gradients and grid lines */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(209,232,35,0.15)_0%,transparent_50%)] pointer-events-none z-0"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_100%,rgba(24,35,40,0.8)_0%,transparent_60%)] pointer-events-none z-0"></div>
        
        {/* Background Grid Pattern */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.02] z-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px"
          }}
        ></div>

        {/* Simplified Border Frame */}
        <div className="absolute inset-6 border border-white/10 pointer-events-none z-10"></div>

        {/* TOP: Header Title */}
        <div className="flex flex-col items-center text-center gap-2 z-10 pt-4">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">
            FIFA World Cup 2026
          </span>
          <h2 className="font-display font-black text-4xl text-white tracking-tight uppercase">
            My Tournament Predictions
          </h2>
          <div className="h-0.5 w-24 bg-primary/40 mt-1"></div>
        </div>

        {/* SVG BRACKET CONNECTOR LINES (Rendered behind capsules) */}
        <svg 
          className="absolute inset-0 z-10 pointer-events-none"
          width="1080" 
          height="1350"
          viewBox="0 0 1080 1350"
        >

          {/* Left Bracket Line Paths */}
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
            d={`M 430 ${sfY[0] + 17} h 10 v ${finalistY + 17 - (sfY[0] + 17)} h 10`} 
            stroke="rgba(255,255,255,0.08)" 
            strokeWidth="1.5" 
            fill="none" 
          />
          <path 
            d={`M 430 ${sfY[1] + 17} h 10 v ${finalistY + 17 - (sfY[1] + 17)} h 10`} 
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

          {/* Right Bracket Line Paths */}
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
            d={`M 650 ${sfY[0] + 17} h -10 v ${finalistY + 17 - (sfY[0] + 17)} h -10`} 
            stroke="rgba(255,255,255,0.08)" 
            strokeWidth="1.5" 
            fill="none" 
          />
          <path 
            d={`M 650 ${sfY[1] + 17} h -10 v ${finalistY + 17 - (sfY[1] + 17)} h -10`} 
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

        {/* BRACKET SLOTS: LEFT COLUMN GRID */}
        {leftCol1.map((team, idx) => renderSlot(team, 20, r32Y[idx], "left", leftCol2[Math.floor(idx/2)]?.name === team?.name))}
        {leftCol2.map((team, idx) => renderSlot(team, 130, r16Y[idx], "left", leftCol3[Math.floor(idx/2)]?.name === team?.name))}
        {leftCol3.map((team, idx) => renderSlot(team, 240, qfY[idx], "left", leftCol4[Math.floor(idx/2)]?.name === team?.name))}
        {leftCol4.map((team, idx) => renderSlot(team, 350, sfY[idx], "left", leftFinalist?.name === team?.name))}

        {/* BRACKET SLOTS: RIGHT COLUMN GRID */}
        {rightCol1.map((team, idx) => renderSlot(team, 980, r32Y[idx], "right", rightCol2[Math.floor(idx/2)]?.name === team?.name))}
        {rightCol2.map((team, idx) => renderSlot(team, 870, r16Y[idx], "right", rightCol3[Math.floor(idx/2)]?.name === team?.name))}
        {rightCol3.map((team, idx) => renderSlot(team, 760, qfY[idx], "right", rightCol4[Math.floor(idx/2)]?.name === team?.name))}
        {rightCol4.map((team, idx) => renderSlot(team, 650, sfY[idx], "right", rightFinalist?.name === team?.name))}

        {/* FINALISTS (Middle flanking the trophy) */}
        {renderSlot(leftFinalist, 450, finalistY, "left", championName === leftFinalist?.name)}
        {renderSlot(rightFinalist, 550, finalistY, "right", championName === rightFinalist?.name)}

        {/* CENTER COLUMN: Trophy Silhouette and Winner */}
        <div className="absolute top-[340px] left-[440px] w-[200px] h-[580px] flex flex-col items-center justify-between pointer-events-none z-10">
          
          {/* Winner Title */}
          <div className="text-center flex flex-col items-center mt-[-60px]">
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary text-glow mb-2">
              Predicted Winner
            </span>
            {champion ? (
              <div className="flex flex-col items-center gap-2.5 bg-brand-dark border border-primary/40 rounded-2xl px-6 py-4 shadow-[0_0_20px_rgba(209,232,35,0.15)] w-[160px]">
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

          {/* Large Gold Trophy in center */}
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

        {/* BOTTOM: Footer Brand */}
        <div className="w-full flex items-center justify-between px-10 text-[9px] uppercase font-bold text-white/30 tracking-widest z-20">
          <div className="flex items-center gap-2">
            <img 
              src="/dextrodevs.png" 
              alt="Dextro Devs Logo" 
              crossOrigin="anonymous"
              className="h-4 w-auto object-contain"
            />
            <span className="font-display font-black text-white lowercase">dextro devs</span>
          </div>

          <span className="text-white/20">www.dextrodevs.com</span>
          
          <span>Made by Dextro Devs</span>
        </div>

      </div>
    </div>
  );
}
