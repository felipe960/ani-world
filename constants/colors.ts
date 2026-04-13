export const Colors = {
  // Core
  dark: "#080F0A",
  card: "#0E1A10",
  card2: "#162018",
  surface: "#1A2A1D",

  // Brand
  green: "#00FF88",
  green2: "#00C96A",
  teal: "#00D4AA",

  // Accent
  yellow: "#FFD700",
  orange: "#FF6B35",
  red: "#FF3B3B",
  blue: "#4FC3F7",
  purple: "#CE93D8",

  // Text
  text: "#E8F5E9",
  muted: "#6B9E72",
  dimmed: "#3A5A3D",

  // Rarity
  rarityCommon: "#AAAAAA",
  rarityUncommon: "#00FF88",
  rarityRare: "#FFD700",
  rarityLegendary: "#CE93D8",

  // Conservation
  statusLC: "#00FF88",
  statusNT: "#00D4AA",
  statusVU: "#FFD700",
  statusEN: "#FF6B35",
  statusCR: "#FF3B3B",
  statusEW: "#CE93D8",
  statusEX: "#666666",

  // Danger
  dangerSafe: "#00FF88",
  dangerCaution: "#FFD700",
  dangerDangerous: "#FF6B35",
  dangerDeadly: "#FF3B3B",
} as const;

export const RarityLabels: Record<string, string> = {
  common: "COMUN",
  uncommon: "POCO COMUN",
  rare: "RARO",
  legendary: "LEGENDARIO",
};

export const ConservationLabels: Record<string, string> = {
  LC: "Preocupacion menor",
  NT: "Casi amenazado",
  VU: "Vulnerable",
  EN: "En peligro",
  CR: "Peligro critico",
  EW: "Extinto en estado salvaje",
  EX: "Extinto",
};

export const DangerLabels: Record<string, string> = {
  safe: "Seguro",
  caution: "Precaucion",
  dangerous: "Peligroso",
  deadly: "Mortal",
};

export const ClassLabels: Record<string, string> = {
  mammal: "MAMIFERO",
  bird: "AVE",
  reptile: "REPTIL",
  amphibian: "ANFIBIO",
  fish: "PEZ",
  insect: "INSECTO",
  arachnid: "ARACNIDO",
  crustacean: "CRUSTACEO",
  mollusk: "MOLUSCO",
};
