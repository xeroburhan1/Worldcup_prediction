export interface KnockoutMatchConfig {
  id: string;
  round: 'r32' | 'r16' | 'qf' | 'sf' | 'third' | 'final';
  parentA: { type: 'group' | 'thirds' | 'match'; id: string; index?: number };
  parentB: { type: 'group' | 'thirds' | 'match'; id: string; index?: number };
  labelA: string;
  labelB: string;
}

export const KNOCKOUT_CONFIG: KnockoutMatchConfig[] = [
  // Round of 32 (16 matches)
  {
    id: "r32-1",
    round: "r32",
    parentA: { type: "group", id: "E", index: 0 },
    parentB: { type: "thirds", id: "E" },
    labelA: "1E",
    labelB: "3rd A/B/C/D/F",
  },
  {
    id: "r32-2",
    round: "r32",
    parentA: { type: "group", id: "C", index: 0 },
    parentB: { type: "group", id: "F", index: 1 },
    labelA: "1C",
    labelB: "2F",
  },
  {
    id: "r32-3",
    round: "r32",
    parentA: { type: "group", id: "K", index: 1 },
    parentB: { type: "group", id: "L", index: 1 },
    labelA: "2K",
    labelB: "2L",
  },
  {
    id: "r32-4",
    round: "r32",
    parentA: { type: "group", id: "J", index: 0 },
    parentB: { type: "group", id: "H", index: 1 },
    labelA: "1J",
    labelB: "2H",
  },
  {
    id: "r32-5",
    round: "r32",
    parentA: { type: "group", id: "A", index: 1 },
    parentB: { type: "group", id: "B", index: 1 },
    labelA: "2A",
    labelB: "2B",
  },
  {
    id: "r32-6",
    round: "r32",
    parentA: { type: "group", id: "A", index: 0 },
    parentB: { type: "thirds", id: "A" },
    labelA: "1A",
    labelB: "3rd C/E/F/H/I",
  },
  {
    id: "r32-7",
    round: "r32",
    parentA: { type: "group", id: "D", index: 0 },
    parentB: { type: "thirds", id: "D" },
    labelA: "1D",
    labelB: "3rd B/E/F/I/J",
  },
  {
    id: "r32-8",
    round: "r32",
    parentA: { type: "group", id: "B", index: 0 },
    parentB: { type: "thirds", id: "B" },
    labelA: "1B",
    labelB: "3rd E/F/G/I/J",
  },
  {
    id: "r32-9",
    round: "r32",
    parentA: { type: "group", id: "I", index: 0 },
    parentB: { type: "thirds", id: "I" },
    labelA: "1I",
    labelB: "3rd C/D/F/G/H",
  },
  {
    id: "r32-10",
    round: "r32",
    parentA: { type: "group", id: "E", index: 1 },
    parentB: { type: "group", id: "I", index: 1 },
    labelA: "2E",
    labelB: "2I",
  },
  {
    id: "r32-11",
    round: "r32",
    parentA: { type: "group", id: "H", index: 0 },
    parentB: { type: "group", id: "J", index: 1 },
    labelA: "1H",
    labelB: "2J",
  },
  {
    id: "r32-12",
    round: "r32",
    parentA: { type: "group", id: "D", index: 1 },
    parentB: { type: "group", id: "G", index: 1 },
    labelA: "2D",
    labelB: "2G",
  },
  {
    id: "r32-13",
    round: "r32",
    parentA: { type: "group", id: "F", index: 0 },
    parentB: { type: "group", id: "C", index: 1 },
    labelA: "1F",
    labelB: "2C",
  },
  {
    id: "r32-14",
    round: "r32",
    parentA: { type: "group", id: "L", index: 0 },
    parentB: { type: "thirds", id: "L" },
    labelA: "1L",
    labelB: "3rd E/H/I/J/K",
  },
  {
    id: "r32-15",
    round: "r32",
    parentA: { type: "group", id: "G", index: 0 },
    parentB: { type: "thirds", id: "G" },
    labelA: "1G",
    labelB: "3rd A/E/H/I/J",
  },
  {
    id: "r32-16",
    round: "r32",
    parentA: { type: "group", id: "K", index: 0 },
    parentB: { type: "thirds", id: "K" },
    labelA: "1K",
    labelB: "3rd D/E/I/J/L",
  },

  // Round of 16 (8 matches)
  {
    id: "r16-1",
    round: "r16",
    parentA: { type: "match", id: "r32-1" },
    parentB: { type: "match", id: "r32-9" },
    labelA: "W32-1",
    labelB: "W32-9",
  },
  {
    id: "r16-2",
    round: "r16",
    parentA: { type: "match", id: "r32-2" },
    parentB: { type: "match", id: "r32-10" },
    labelA: "W32-2",
    labelB: "W32-10",
  },
  {
    id: "r16-3",
    round: "r16",
    parentA: { type: "match", id: "r32-3" },
    parentB: { type: "match", id: "r32-11" },
    labelA: "W32-3",
    labelB: "W32-11",
  },
  {
    id: "r16-4",
    round: "r16",
    parentA: { type: "match", id: "r32-4" },
    parentB: { type: "match", id: "r32-12" },
    labelA: "W32-4",
    labelB: "W32-12",
  },
  {
    id: "r16-5",
    round: "r16",
    parentA: { type: "match", id: "r32-5" },
    parentB: { type: "match", id: "r32-13" },
    labelA: "W32-5",
    labelB: "W32-13",
  },
  {
    id: "r16-6",
    round: "r16",
    parentA: { type: "match", id: "r32-6" },
    parentB: { type: "match", id: "r32-14" },
    labelA: "W32-6",
    labelB: "W32-14",
  },
  {
    id: "r16-7",
    round: "r16",
    parentA: { type: "match", id: "r32-7" },
    parentB: { type: "match", id: "r32-15" },
    labelA: "W32-7",
    labelB: "W32-15",
  },
  {
    id: "r16-8",
    round: "r16",
    parentA: { type: "match", id: "r32-8" },
    parentB: { type: "match", id: "r32-16" },
    labelA: "W32-8",
    labelB: "W32-16",
  },

  // Quarter Finals (4 matches)
  {
    id: "qf-1",
    round: "qf",
    parentA: { type: "match", id: "r16-1" },
    parentB: { type: "match", id: "r16-5" },
    labelA: "W16-1",
    labelB: "W16-5",
  },
  {
    id: "qf-2",
    round: "qf",
    parentA: { type: "match", id: "r16-2" },
    parentB: { type: "match", id: "r16-6" },
    labelA: "W16-2",
    labelB: "W16-6",
  },
  {
    id: "qf-3",
    round: "qf",
    parentA: { type: "match", id: "r16-3" },
    parentB: { type: "match", id: "r16-7" },
    labelA: "W16-3",
    labelB: "W16-7",
  },
  {
    id: "qf-4",
    round: "qf",
    parentA: { type: "match", id: "r16-4" },
    parentB: { type: "match", id: "r16-8" },
    labelA: "W16-4",
    labelB: "W16-8",
  },

  // Semi Finals (2 matches)
  {
    id: "sf-1",
    round: "sf",
    parentA: { type: "match", id: "qf-1" },
    parentB: { type: "match", id: "qf-3" },
    labelA: "WQF-1",
    labelB: "WQF-3",
  },
  {
    id: "sf-2",
    round: "sf",
    parentA: { type: "match", id: "qf-2" },
    parentB: { type: "match", id: "qf-4" },
    labelA: "WQF-2",
    labelB: "WQF-4",
  },

  // Third Place Match
  {
    id: "third-place",
    round: "third",
    parentA: { type: "match", id: "sf-1" }, // We'll look up the loser of sf-1
    parentB: { type: "match", id: "sf-2" }, // We'll look up the loser of sf-2
    labelA: "LSF-1",
    labelB: "LSF-2",
  },

  // Final Match
  {
    id: "final",
    round: "final",
    parentA: { type: "match", id: "sf-1" },
    parentB: { type: "match", id: "sf-2" },
    labelA: "WSF-1",
    labelB: "WSF-2",
  },
];

// Helper to check if a match is on the left side or right side of the bracket layout
export const isLeftMatch = (matchId: string): boolean => {
  // Matches leading to sf-1 (left side):
  // r32-1, r32-3, r32-5, r32-7, r32-9, r32-11, r32-13, r32-15
  // r16-1, r16-3, r16-5, r16-7
  // qf-1, qf-3
  // sf-1
  if (matchId.startsWith("r32-")) {
    const num = parseInt(matchId.split("-")[1], 10);
    return [1, 3, 5, 7, 9, 11, 13, 15].includes(num);
  }
  if (matchId.startsWith("r16-")) {
    const num = parseInt(matchId.split("-")[1], 10);
    return [1, 3, 5, 7].includes(num);
  }
  if (matchId.startsWith("qf-")) {
    const num = parseInt(matchId.split("-")[1], 10);
    return [1, 3].includes(num);
  }
  if (matchId === "sf-1") return true;
  return false;
};
