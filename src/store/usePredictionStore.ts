import { create } from "zustand";
import { TEAMS, ALL_TEAMS, Team, getTeamByName } from "../data/teams";
import { KNOCKOUT_CONFIG, KnockoutMatchConfig } from "../data/bracket";

const ALLOWED_GROUPS: Record<string, string[]> = {
  A: ["C", "E", "F", "H", "I"],
  B: ["E", "F", "G", "I", "J"],
  D: ["B", "E", "F", "I", "J"],
  E: ["A", "B", "C", "D", "F"],
  G: ["A", "E", "H", "I", "J"],
  I: ["C", "D", "F", "G", "H"],
  K: ["D", "E", "I", "J", "L"],
  L: ["E", "H", "I", "J", "K"]
};

export function getThirdsPairingForState(
  groupRankings: Record<string, string[]>,
  bestThirds: string[]
): Record<string, Team> {
  const result: Record<string, Team> = {};
  const winners = ["E", "I", "A", "L", "D", "G", "B", "K"];

  const qualifiedThirds: { group: string; team: Team }[] = [];
  bestThirds.forEach((name) => {
    const groupId = Object.keys(groupRankings).find(
      (gid) => groupRankings[gid]?.[2] === name
    );
    const team = ALL_TEAMS.find((t) => t.name === name);
    if (groupId && team) {
      qualifiedThirds.push({ group: groupId, team });
    }
  });

  const used = new Set<string>();

  function backtrack(winnerIndex: number): boolean {
    if (winnerIndex === winners.length) return true;
    const winner = winners[winnerIndex];
    const allowed = ALLOWED_GROUPS[winner];

    for (const third of qualifiedThirds) {
      if (used.has(third.team.name)) continue;
      if (!allowed.includes(third.group)) continue;
      if (third.group === winner) continue;

      result[winner] = third.team;
      used.add(third.team.name);

      if (backtrack(winnerIndex + 1)) return true;

      delete result[winner];
      used.delete(third.team.name);
    }
    return false;
  }

  if (backtrack(0)) {
    return result;
  }

  const fallback: Record<string, Team> = {};
  winners.forEach((winner, idx) => {
    if (qualifiedThirds[idx]) {
      fallback[winner] = qualifiedThirds[idx].team;
    }
  });
  return fallback;
}

// Achievements definition
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "football-expert",
    title: "Football Expert",
    description: "Completed your entire World Cup 2026 tournament prediction bracket.",
    icon: "⚽",
  },
  {
    id: "giant-killer",
    title: "Giant Killer",
    description: "Predicted a team ranked outside the FIFA top 40 to reach the Quarter-Finals.",
    icon: "👹",
  },
  {
    id: "perfect-predictor",
    title: "Underdog Champion",
    description: "Crowned a team ranked outside the FIFA top 20 as the World Cup Champion.",
    icon: "👑",
  },
];

interface PredictionState {
  // Wizard step: 0 = Hero, 1 = Group Stage, 2 = Best Thirds, 3 = Knockouts, 4 = Results
  step: number;
  groupRankings: Record<string, string[]>; // groupId -> list of team names (1st to 4th)
  bestThirds: string[]; // 8 team names (ordered 1st to 8th)
  isThirdsCustomized: boolean;
  knockoutMatches: Record<string, string>; // matchId -> winner team name
  unlockedAchievements: string[];
  isReadOnly: boolean; // For shared view
  
  // Actions
  setStep: (step: number) => void;
  reorderGroup: (groupId: string, teamName: string, direction: "up" | "down") => void;
  setGroupRankings: (rankings: Record<string, string[]>) => void;
  setBestThirds: (thirds: string[]) => void;
  toggleThirdPlaceTeam: (teamName: string) => void;
  predictMatch: (matchId: string, winnerName: string) => void;
  resetPredictions: () => void;
  checkAchievements: () => void;
  getShareUrl: () => string;
  loadShareCode: (code: string) => boolean;
  saveToLocalStorage: () => void;
  
  // Computed helpers
  getThirdPlaceCandidates: () => { team: Team; selected: boolean }[];
  getMatchTeamsForState: (
    matchId: string,
    groupRankings: Record<string, string[]>,
    bestThirds: string[],
    knockoutMatches: Record<string, string>
  ) => { teamA: Team | null; teamB: Team | null };
  getMatchTeams: (matchId: string) => { teamA: Team | null; teamB: Team | null; labelA: string; labelB: string };
  isMatchPredictable: (matchId: string) => boolean;
  isStepCompleted: (stepNum: number) => boolean;
}

// Default rankings are sorted by FIFA rank (strongest first)
const getDefaultGroupRankings = (): Record<string, string[]> => {
  const rankings: Record<string, string[]> = {};
  Object.keys(TEAMS).forEach((groupId) => {
    rankings[groupId] = [...TEAMS[groupId]]
      .sort((a, b) => a.ranking - b.ranking)
      .map((t) => t.name);
  });
  return rankings;
};

// Calculate default best thirds based on current group rankings
const calculateDefaultBestThirds = (groupRankings: Record<string, string[]>, currentBestThirds: string[], isCustomized: boolean): { bestThirds: string[], isCustomized: boolean } => {
  // 1. Get the 12 third-place teams (index 2 in each group)
  const thirdPlaceTeams: Team[] = [];
  Object.keys(groupRankings).forEach((groupId) => {
    const teamName = groupRankings[groupId][2];
    const team = ALL_TEAMS.find((t) => t.name === teamName);
    if (team) thirdPlaceTeams.push(team);
  });

  // Sort them by FIFA ranking (lowest ranking number is best)
  const sortedCandidates = [...thirdPlaceTeams].sort((a, b) => a.ranking - b.ranking);
  const defaultTop8 = sortedCandidates.slice(0, 8).map((t) => t.name);

  if (!isCustomized) {
    return { bestThirds: defaultTop8, isCustomized: false };
  }

  // If customized, keep previously selected teams if they are still in third place
  const candidateNames = thirdPlaceTeams.map((t) => t.name);
  const updatedThirds = currentBestThirds.filter((name) => candidateNames.includes(name));

  // Fill up to 8 with highest-ranked candidates that aren't already included
  while (updatedThirds.length < 8 && sortedCandidates.length > 0) {
    const nextBest = sortedCandidates.find((t) => !updatedThirds.includes(t.name));
    if (nextBest) {
      updatedThirds.push(nextBest.name);
    } else {
      break;
    }
  }

  return { bestThirds: updatedThirds, isCustomized: updatedThirds.length === 8 };
};

export const usePredictionStore = create<PredictionState>((set, get) => ({
  step: 0,
  groupRankings: getDefaultGroupRankings(),
  bestThirds: [],
  isThirdsCustomized: false,
  knockoutMatches: {},
  unlockedAchievements: [],
  isReadOnly: false,

  setStep: (step) => {
    set({ step });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },

  reorderGroup: (groupId, teamName, direction) => {
    const { groupRankings, bestThirds, isThirdsCustomized, knockoutMatches } = get();
    const group = [...(groupRankings[groupId] || [])];
    const index = group.indexOf(teamName);
    if (index === -1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= group.length) return;

    // Swap
    const temp = group[index];
    group[index] = group[newIndex];
    group[newIndex] = temp;

    const newGroupRankings = { ...groupRankings, [groupId]: group };

    // Update best thirds automatically
    const { bestThirds: newBestThirds, isCustomized: newCustom } = calculateDefaultBestThirds(
      newGroupRankings,
      bestThirds,
      isThirdsCustomized
    );

    // If third place candidate changed, we must clean knockout matches that are invalidated
    // (any match involving a team that is no longer in the R32 bracket)
    const newR32Teams = new Set<string>();
    Object.keys(newGroupRankings).forEach((gid) => {
      newR32Teams.add(newGroupRankings[gid][0]); // 1st
      newR32Teams.add(newGroupRankings[gid][1]); // 2nd
    });
    newBestThirds.forEach((t) => newR32Teams.add(t));

    const newKnockoutMatches = { ...knockoutMatches };
    // Let's reset the entire bracket to be safe or run a clean cascade reset
    let changed = true;
    while (changed) {
      changed = false;
      // Evaluate each match configured
      KNOCKOUT_CONFIG.forEach((match) => {
        const { teamA, teamB } = get().getMatchTeamsForState(match.id, newGroupRankings, newBestThirds, newKnockoutMatches);
        const currentWinner = newKnockoutMatches[match.id];
        
        if (currentWinner) {
          // If the predicted winner is no longer teamA or teamB, clear it
          if ((teamA?.name !== currentWinner) && (teamB?.name !== currentWinner)) {
            delete newKnockoutMatches[match.id];
            changed = true;
          }
        }
      });
    }

    set({
      groupRankings: newGroupRankings,
      bestThirds: newBestThirds,
      isThirdsCustomized: newCustom,
      knockoutMatches: newKnockoutMatches,
    });

    get().checkAchievements();
    get().saveToLocalStorage();
  },

  setGroupRankings: (rankings) => {
    set({ groupRankings: rankings });
    get().saveToLocalStorage();
  },

  setBestThirds: (thirds) => {
    set({ bestThirds: thirds, isThirdsCustomized: true });
    get().checkAchievements();
    get().saveToLocalStorage();
  },

  toggleThirdPlaceTeam: (teamName) => {
    const { bestThirds, groupRankings } = get();
    // Verify it is a valid 3rd place candidate
    const thirdCandidates = Object.keys(groupRankings).map((gid) => groupRankings[gid][2]);
    if (!thirdCandidates.includes(teamName)) return;

    let newBestThirds = [...bestThirds];
    if (newBestThirds.includes(teamName)) {
      // Don't go below 8 if possible, or just remove it
      newBestThirds = newBestThirds.filter((name) => name !== teamName);
    } else {
      if (newBestThirds.length >= 8) {
        // Remove first one and add the new one
        newBestThirds.shift();
      }
      newBestThirds.push(teamName);
    }

    // Cascade clear bracket matches
    const newKnockoutMatches = { ...get().knockoutMatches };
    let changed = true;
    while (changed) {
      changed = false;
      KNOCKOUT_CONFIG.forEach((match) => {
        const { teamA, teamB } = get().getMatchTeamsForState(match.id, groupRankings, newBestThirds, newKnockoutMatches);
        const currentWinner = newKnockoutMatches[match.id];
        if (currentWinner) {
          if ((teamA?.name !== currentWinner) && (teamB?.name !== currentWinner)) {
            delete newKnockoutMatches[match.id];
            changed = true;
          }
        }
      });
    }

    set({
      bestThirds: newBestThirds,
      isThirdsCustomized: true,
      knockoutMatches: newKnockoutMatches,
    });
    get().checkAchievements();
    get().saveToLocalStorage();
  },

  predictMatch: (matchId, winnerName) => {
    const { knockoutMatches } = get();
    const newKnockoutMatches = { ...knockoutMatches, [matchId]: winnerName };

    // Cascade reset forward matches if the winner change affects downstream teams
    let changed = true;
    while (changed) {
      changed = false;
      KNOCKOUT_CONFIG.forEach((match) => {
        const { teamA, teamB } = get().getMatchTeamsForState(match.id, get().groupRankings, get().bestThirds, newKnockoutMatches);
        const currentWinner = newKnockoutMatches[match.id];
        if (currentWinner) {
          if (teamA?.name !== currentWinner && teamB?.name !== currentWinner) {
            delete newKnockoutMatches[match.id];
            changed = true;
          }
        }
      });
    }

    set({ knockoutMatches: newKnockoutMatches });
    get().checkAchievements();
    get().saveToLocalStorage();
  },

  resetPredictions: () => {
    const defaultRankings = getDefaultGroupRankings();
    const { bestThirds: defaultThirds } = calculateDefaultBestThirds(defaultRankings, [], false);
    set({
      step: 0,
      groupRankings: defaultRankings,
      bestThirds: defaultThirds,
      isThirdsCustomized: false,
      knockoutMatches: {},
      unlockedAchievements: [],
      isReadOnly: false,
    });
    // Clear localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("world_cup_2026_predictions");
    }
  },

  getThirdPlaceCandidates: () => {
    const { groupRankings, bestThirds } = get();
    const candidates: { team: Team; selected: boolean }[] = [];
    
    Object.keys(groupRankings).forEach((groupId) => {
      const teamName = groupRankings[groupId][2];
      const team = ALL_TEAMS.find((t) => t.name === teamName);
      if (team) {
        candidates.push({
          team,
          selected: bestThirds.includes(teamName),
        });
      }
    });

    // Sort by FIFA rank ascending for display
    return candidates.sort((a, b) => a.team.ranking - b.team.ranking);
  },

  // State-independent helper used for cascade evaluation during updates
  getMatchTeamsForState: (matchId, groupRankings, bestThirds, knockoutMatches) => {
    const config = KNOCKOUT_CONFIG.find((c) => c.id === matchId);
    if (!config) return { teamA: null, teamB: null };

    const getTeamFromParent = (parent: typeof config.parentA): Team | null => {
      if (parent.type === "group") {
        const teamName = groupRankings[parent.id]?.[parent.index ?? 0];
        return ALL_TEAMS.find((t) => t.name === teamName) || null;
      }
      if (parent.type === "thirds") {
        const pairing = getThirdsPairingForState(groupRankings, bestThirds);
        return pairing[parent.id] || null;
      }
      if (parent.type === "match") {
        const parentMatchId = parent.id;
        
        // Special logic for Third-Place Match (Losers of Semi Finals)
        if (matchId === "third-place") {
          const parentConfig = KNOCKOUT_CONFIG.find((c) => c.id === parentMatchId);
          if (!parentConfig) return null;
          
          // Get teams in parent match recursively
          const parentTeams = get().getMatchTeamsForState(parentMatchId, groupRankings, bestThirds, knockoutMatches);
          const parentWinnerName = knockoutMatches[parentMatchId];
          
          if (!parentTeams.teamA || !parentTeams.teamB || !parentWinnerName) return null;
          
          // Loser is the team that didn't win
          return parentTeams.teamA.name === parentWinnerName ? parentTeams.teamB : parentTeams.teamA;
        }

        const winnerName = knockoutMatches[parentMatchId];
        return ALL_TEAMS.find((t) => t.name === winnerName) || null;
      }
      return null;
    };

    return {
      teamA: getTeamFromParent(config.parentA),
      teamB: getTeamFromParent(config.parentB),
    };
  },

  getMatchTeams: (matchId) => {
    const { groupRankings, bestThirds, knockoutMatches } = get();
    const config = KNOCKOUT_CONFIG.find((c) => c.id === matchId);
    if (!config) return { teamA: null, teamB: null, labelA: "", labelB: "" };

    const { teamA, teamB } = get().getMatchTeamsForState(matchId, groupRankings, bestThirds, knockoutMatches);
    
    return {
      teamA,
      teamB,
      labelA: config.labelA,
      labelB: config.labelB,
    };
  },

  isMatchPredictable: (matchId) => {
    const { teamA, teamB } = get().getMatchTeams(matchId);
    return teamA !== null && teamB !== null;
  },

  isStepCompleted: (stepNum) => {
    const { groupRankings, bestThirds, knockoutMatches } = get();
    
    if (stepNum === 1) return Object.keys(groupRankings).length === 12;
    if (stepNum === 2) return bestThirds.length === 8;
    
    // Knockouts step (R32 is step 3, R16 is 4, QF is 5, SF is 6, Third is 7, Final is 8)
    const roundMap: Record<number, string> = {
      3: "r32",
      4: "r16",
      5: "qf",
      6: "sf",
      7: "third",
      8: "final",
    };
    
    const roundName = roundMap[stepNum];
    if (!roundName) return false;
    
    // Special check for Third Place: it's optional per prompt description ("Optional prediction"),
    // but let's allow progressing even if not predicted, or require it if preferred. Let's make it optional!
    if (roundName === "third") return true;

    // Filter configs for this round
    const matchesInRound = KNOCKOUT_CONFIG.filter((c) => c.round === roundName);
    return matchesInRound.every((m) => knockoutMatches[m.id] !== undefined);
  },

  checkAchievements: () => {
    const { groupRankings, knockoutMatches } = get();
    const unlocked: string[] = [];

    // 1. Football Expert: Predicted the Final Champion
    if (knockoutMatches["final"]) {
      unlocked.push("football-expert");
    }

    // 2. Giant Killer: Predicted a team ranked > 40 to reach QF
    const qfWinnersAndParticipants = new Set<string>();
    const qfMatches = ["qf-1", "qf-2", "qf-3", "qf-4"];
    qfMatches.forEach((matchId) => {
      const { teamA, teamB } = get().getMatchTeams(matchId);
      if (teamA) qfWinnersAndParticipants.add(teamA.name);
      if (teamB) qfWinnersAndParticipants.add(teamB.name);
    });

    const hasGiantKiller = Array.from(qfWinnersAndParticipants).some((name) => {
      const team = getTeamByName(name);
      return team && team.ranking > 40;
    });
    if (hasGiantKiller) {
      unlocked.push("giant-killer");
    }

    // 3. Underdog Champion: Crowned a team ranked > 20 as champion
    const championName = knockoutMatches["final"];
    if (championName) {
      const champ = getTeamByName(championName);
      if (champ && champ.ranking > 20) {
        unlocked.push("perfect-predictor");
      }
    }

    set({ unlockedAchievements: unlocked });
  },

  getShareUrl: () => {
    const { groupRankings, bestThirds, knockoutMatches } = get();
    
    // Create compact representation
    // 1. For each group, store the index arrangement.
    const groupCodes: Record<string, number[]> = {};
    Object.keys(groupRankings).forEach((gid) => {
      const defaultOrder = [...TEAMS[gid]].sort((a, b) => a.ranking - b.ranking).map((t) => t.name);
      groupCodes[gid] = groupRankings[gid].map((name) => defaultOrder.indexOf(name));
    });

    // 2. For best thirds, get indices from the sorted candidates list
    // List of 3rd place teams, sorted alphabetically by group
    const thirdCandidates = Object.keys(groupRankings).map((gid) => groupRankings[gid][2]);
    const thirdsIndices = bestThirds.map((name) => thirdCandidates.indexOf(name));

    // 3. For knockouts, map matchId -> 0 (teamA wins) or 1 (teamB wins)
    const matchChoices: Record<string, number> = {};
    Object.keys(knockoutMatches).forEach((mid) => {
      const { teamA } = get().getMatchTeams(mid);
      if (teamA) {
        matchChoices[mid] = knockoutMatches[mid] === teamA.name ? 0 : 1;
      }
    });

    const data = {
      g: groupCodes,
      t: thirdsIndices,
      k: matchChoices,
    };

    const jsonStr = JSON.stringify(data);
    const code = typeof window !== "undefined" ? btoa(unescape(encodeURIComponent(jsonStr))) : "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}?p=${code}`;
  },

  loadShareCode: (code) => {
    try {
      const jsonStr = decodeURIComponent(escape(atob(code)));
      const data = JSON.parse(jsonStr);

      if (!data.g || !data.t || !data.k) return false;

      // Reconstruct groupRankings
      const newGroupRankings: Record<string, string[]> = {};
      Object.keys(data.g).forEach((gid) => {
        const defaultOrder = [...TEAMS[gid]].sort((a, b) => a.ranking - b.ranking).map((t) => t.name);
        const indices: number[] = data.g[gid];
        newGroupRankings[gid] = indices.map((idx) => defaultOrder[idx]);
      });

      // Reconstruct bestThirds
      const thirdCandidates = Object.keys(newGroupRankings).map((gid) => newGroupRankings[gid][2]);
      const newBestThirds = (data.t as number[]).map((idx) => thirdCandidates[idx]).filter(Boolean);

      // Reconstruct knockout matches
      const newKnockoutMatches: Record<string, string> = {};
      
      // We must reconstruct knockout matches sequentially from R32 up,
      // because getMatchTeams depends on previous rounds!
      const rounds = ["r32", "r16", "qf", "sf", "third", "final"];
      rounds.forEach((round) => {
        const matchesInRound = KNOCKOUT_CONFIG.filter((m) => m.round === round);
        matchesInRound.forEach((match) => {
          const choice = data.k[match.id];
          if (choice !== undefined) {
            // Recompute teams using the currently accumulated bracket state
            const { teamA, teamB } = get().getMatchTeamsForState(
              match.id,
              newGroupRankings,
              newBestThirds,
              newKnockoutMatches
            );
            if (choice === 0 && teamA) {
              newKnockoutMatches[match.id] = teamA.name;
            } else if (choice === 1 && teamB) {
              newKnockoutMatches[match.id] = teamB.name;
            }
          }
        });
      });

      set({
        groupRankings: newGroupRankings,
        bestThirds: newBestThirds,
        isThirdsCustomized: true,
        knockoutMatches: newKnockoutMatches,
        isReadOnly: true,
        step: 9, // Jump straight to results screen for sharing!
      });
      get().checkAchievements();
      return true;
    } catch (err) {
      console.error("Failed to load prediction share code:", err);
      return false;
    }
  },

  // Save predictions to localStorage
  saveToLocalStorage: () => {
    if (typeof window === "undefined" || get().isReadOnly) return;
    const { groupRankings, bestThirds, isThirdsCustomized, knockoutMatches } = get();
    const data = {
      groupRankings,
      bestThirds,
      isThirdsCustomized,
      knockoutMatches,
    };
    localStorage.setItem("world_cup_2026_predictions", JSON.stringify(data));
  },
}));

// Load from localStorage on initialization (browser only)
if (typeof window !== "undefined") {
  const saved = localStorage.getItem("world_cup_2026_predictions");
  if (saved) {
    try {
      const data = JSON.parse(saved);
      usePredictionStore.setState({
        groupRankings: data.groupRankings || getDefaultGroupRankings(),
        bestThirds: data.bestThirds || [],
        isThirdsCustomized: data.isThirdsCustomized || false,
        knockoutMatches: data.knockoutMatches || {},
      });
      usePredictionStore.getState().checkAchievements();
    } catch (e) {
      console.error("Failed to load predictions from localStorage", e);
    }
  }
}
