export interface Team {
  name: string;
  iso: string;
  code: string;
  ranking: number;
  group: string;
}

export const TEAMS: Record<string, Team[]> = {
  A: [
    { name: "Mexico", iso: "mx", code: "MEX", ranking: 15, group: "A" },
    { name: "South Africa", iso: "za", code: "RSA", ranking: 59, group: "A" },
    { name: "Korea Republic", iso: "kr", code: "KOR", ranking: 22, group: "A" },
    { name: "Czechia", iso: "cz", code: "CZE", ranking: 35, group: "A" },
  ],
  B: [
    { name: "Canada", iso: "ca", code: "CAN", ranking: 40, group: "B" },
    { name: "Switzerland", iso: "ch", code: "SUI", ranking: 19, group: "B" },
    { name: "Qatar", iso: "qa", code: "QAT", ranking: 37, group: "B" },
    { name: "Bosnia and Herzegovina", iso: "ba", code: "BIH", ranking: 74, group: "B" },
  ],
  C: [
    { name: "Brazil", iso: "br", code: "BRA", ranking: 5, group: "C" },
    { name: "Morocco", iso: "ma", code: "MAR", ranking: 13, group: "C" },
    { name: "Haiti", iso: "ht", code: "HAI", ranking: 86, group: "C" },
    { name: "Scotland", iso: "gb-sct", code: "SCO", ranking: 39, group: "C" },
  ],
  D: [
    { name: "United States", iso: "us", code: "USA", ranking: 12, group: "D" },
    { name: "Paraguay", iso: "py", code: "PAR", ranking: 56, group: "D" },
    { name: "Australia", iso: "au", code: "AUS", ranking: 24, group: "D" },
    { name: "Türkiye", iso: "tr", code: "TUR", ranking: 26, group: "D" },
  ],
  E: [
    { name: "Germany", iso: "de", code: "GER", ranking: 11, group: "E" },
    { name: "Curaçao", iso: "cw", code: "CUW", ranking: 90, group: "E" },
    { name: "Côte d’Ivoire", iso: "ci", code: "CIV", ranking: 38, group: "E" },
    { name: "Ecuador", iso: "ec", code: "ECU", ranking: 30, group: "E" },
  ],
  F: [
    { name: "Netherlands", iso: "nl", code: "NED", ranking: 7, group: "F" },
    { name: "Japan", iso: "jp", code: "JPN", ranking: 16, group: "F" },
    { name: "Tunisia", iso: "tn", code: "TUN", ranking: 41, group: "F" },
    { name: "Sweden", iso: "se", code: "SWE", ranking: 28, group: "F" },
  ],
  G: [
    { name: "Belgium", iso: "be", code: "BEL", ranking: 6, group: "G" },
    { name: "Egypt", iso: "eg", code: "EGY", ranking: 32, group: "G" },
    { name: "Iran", iso: "ir", code: "IRN", ranking: 20, group: "G" },
    { name: "New Zealand", iso: "nz", code: "NZL", ranking: 104, group: "G" },
  ],
  H: [
    { name: "Spain", iso: "es", code: "ESP", ranking: 3, group: "H" },
    { name: "Cabo Verde", iso: "cv", code: "CPV", ranking: 65, group: "H" },
    { name: "Saudi Arabia", iso: "sa", code: "KSA", ranking: 53, group: "H" },
    { name: "Uruguay", iso: "uy", code: "URU", ranking: 14, group: "H" },
  ],
  I: [
    { name: "France", iso: "fr", code: "FRA", ranking: 2, group: "I" },
    { name: "Senegal", iso: "sn", code: "SEN", ranking: 18, group: "I" },
    { name: "Norway", iso: "no", code: "NOR", ranking: 44, group: "I" },
    { name: "Iraq", iso: "iq", code: "IRQ", ranking: 58, group: "I" },
  ],
  J: [
    { name: "Argentina", iso: "ar", code: "ARG", ranking: 1, group: "J" },
    { name: "Algeria", iso: "dz", code: "ALG", ranking: 43, group: "J" },
    { name: "Austria", iso: "at", code: "AUT", ranking: 23, group: "J" },
    { name: "Jordan", iso: "jo", code: "JOR", ranking: 71, group: "J" },
  ],
  K: [
    { name: "Portugal", iso: "pt", code: "POR", ranking: 8, group: "K" },
    { name: "Uzbekistan", iso: "uz", code: "UZB", ranking: 60, group: "K" },
    { name: "Colombia", iso: "co", code: "COL", ranking: 9, group: "K" },
    { name: "Congo DR", iso: "cd", code: "COD", ranking: 62, group: "K" },
  ],
  L: [
    { name: "England", iso: "gb-eng", code: "ENG", ranking: 4, group: "L" },
    { name: "Croatia", iso: "hr", code: "CRO", ranking: 10, group: "L" },
    { name: "Ghana", iso: "gh", code: "GHA", ranking: 68, group: "L" },
    { name: "Panama", iso: "pa", code: "PAN", ranking: 42, group: "L" },
  ],
};

export const ALL_TEAMS: Team[] = Object.values(TEAMS).flat();

export const getTeamByName = (name: string): Team | undefined => {
  return ALL_TEAMS.find((t) => t.name === name);
};

export const getFlagUrl = (iso: string): string => {
  if (iso === "gb-eng" || iso === "gb-sct") {
    return `https://flagcdn.com/w80/${iso}.png`;
  }
  return `https://flagcdn.com/w80/${iso.toLowerCase()}.png`;
};
