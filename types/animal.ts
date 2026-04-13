export type ConservationStatus =
  | "LC" // Least Concern
  | "NT" // Near Threatened
  | "VU" // Vulnerable
  | "EN" // Endangered
  | "CR" // Critically Endangered
  | "EW" // Extinct in Wild
  | "EX"; // Extinct

export type Rarity = "common" | "uncommon" | "rare" | "legendary";

export type AnimalClass =
  | "mammal"
  | "bird"
  | "reptile"
  | "amphibian"
  | "fish"
  | "insect"
  | "arachnid"
  | "crustacean"
  | "mollusk";

export type DangerLevel = "safe" | "caution" | "dangerous" | "deadly";

export interface AnimalData {
  id: string;
  commonName: string;
  scientificName: string;
  animalClass: AnimalClass;
  rarity: Rarity;
  conservationStatus: ConservationStatus;
  dangerLevel: DangerLevel;
  diet: string;
  habitat: string;
  size: string;
  weight: string;
  lifespan: string;
  reproduction: string;
  speed?: string;
  funFact: string;
  humanImpact: string;
  region: string;
}

export interface CapturedAnimal {
  id: string;
  animal: AnimalData;
  capturedAt: string; // ISO date
  photoUri: string;
  pixelArtUri?: string;
  pixelArtEmoji: string; // fallback emoji
  location?: {
    latitude: number;
    longitude: number;
  };
}

export interface DailyStreak {
  currentStreak: number;
  longestStreak: number;
  lastScanDate: string; // YYYY-MM-DD
}

export type AchievementId =
  | "first_catch"
  | "catch_10"
  | "catch_50"
  | "catch_100"
  | "first_uncommon"
  | "first_rare"
  | "first_legendary"
  | "rare_hunter_10"
  | "legendary_collector_5"
  | "streak_3"
  | "streak_7"
  | "streak_30"
  | "class_master_mammal"
  | "class_master_bird"
  | "class_master_reptile"
  | "conservationist"
  | "night_owl"
  | "speed_demon";

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string; // ISO date, undefined = locked
}

export interface UserProfile {
  totalCaptures: number;
  commonCount: number;
  uncommonCount: number;
  rareCount: number;
  legendaryCount: number;
  scansToday: number;
  scansThisMonth: number;
  level: number;
  xp: number;
  joinedAt: string;
  // Engagement
  streak: DailyStreak;
  achievements: Achievement[];
  hasCompletedOnboarding: boolean;
  soundEnabled: boolean;
  dailyChallengeLastDate?: string;
  dailyChallengeTarget?: AnimalClass;
  dailyChallengeCompleted?: boolean;
}

export interface ScanResult {
  success: boolean;
  animal?: AnimalData;
  confidence?: number;
  error?: string;
}
