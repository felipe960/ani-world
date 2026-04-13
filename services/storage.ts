import AsyncStorage from "@react-native-async-storage/async-storage";
import { CapturedAnimal, UserProfile, AnimalClass } from "@/types/animal";
import { MOCK_CAPTURED } from "@/constants/mockAnimals";
import { initAchievements } from "./achievements";

const KEYS = {
  COLLECTION: "aniworld_collection",
  PROFILE: "aniworld_profile",
  API_KEY: "aniworld_api_key",
};

const DEFAULT_PROFILE: UserProfile = {
  totalCaptures: 0,
  commonCount: 0,
  uncommonCount: 0,
  rareCount: 0,
  legendaryCount: 0,
  scansToday: 0,
  scansThisMonth: 0,
  level: 1,
  xp: 0,
  joinedAt: new Date().toISOString(),
  streak: {
    currentStreak: 0,
    longestStreak: 0,
    lastScanDate: "",
  },
  achievements: initAchievements(),
  hasCompletedOnboarding: false,
  soundEnabled: true,
};

function getTodayDate(): string {
  return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
}

function getYesterdayDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

// --- Collection ---

export async function getCollection(): Promise<CapturedAnimal[]> {
  const raw = await AsyncStorage.getItem(KEYS.COLLECTION);
  if (!raw) {
    await AsyncStorage.setItem(KEYS.COLLECTION, JSON.stringify(MOCK_CAPTURED));
    return MOCK_CAPTURED;
  }
  return JSON.parse(raw);
}

export async function addToCollection(
  animal: CapturedAnimal
): Promise<CapturedAnimal[]> {
  const collection = await getCollection();
  collection.unshift(animal);
  await AsyncStorage.setItem(KEYS.COLLECTION, JSON.stringify(collection));
  return collection;
}

export async function isAnimalCaptured(animalId: string): Promise<boolean> {
  const collection = await getCollection();
  return collection.some((c) => c.animal.id === animalId);
}

// --- Profile ---

export async function getProfile(): Promise<UserProfile> {
  const raw = await AsyncStorage.getItem(KEYS.PROFILE);
  if (!raw) {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
    return { ...DEFAULT_PROFILE };
  }
  // Merge with defaults for migration of old profiles
  const stored = JSON.parse(raw);
  return { ...DEFAULT_PROFILE, ...stored };
}

export async function updateProfile(
  updates: Partial<UserProfile>
): Promise<UserProfile> {
  const profile = await getProfile();
  const updated = { ...profile, ...updates };
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(updated));
  return updated;
}

export async function addCaptureStat(
  rarity: string
): Promise<{ profile: UserProfile; leveledUp: boolean; previousLevel: number }> {
  const profile = await getProfile();
  const previousLevel = profile.level;

  profile.totalCaptures += 1;
  profile.scansToday += 1;
  profile.scansThisMonth += 1;

  // XP por rareza
  const xpMap: Record<string, number> = {
    common: 10,
    uncommon: 25,
    rare: 50,
    legendary: 100,
  };
  profile.xp += xpMap[rarity] || 10;

  // Nivel: cada 100 XP
  profile.level = Math.floor(profile.xp / 100) + 1;
  const leveledUp = profile.level > previousLevel;

  // Contador por rareza
  switch (rarity) {
    case "common":
      profile.commonCount += 1;
      break;
    case "uncommon":
      profile.uncommonCount += 1;
      break;
    case "rare":
      profile.rareCount += 1;
      break;
    case "legendary":
      profile.legendaryCount += 1;
      break;
  }

  // Streak logic
  const today = getTodayDate();
  const yesterday = getYesterdayDate();

  if (profile.streak.lastScanDate === today) {
    // Ya escaneo hoy, no cambiar streak
  } else if (profile.streak.lastScanDate === yesterday) {
    // Dia consecutivo!
    profile.streak.currentStreak += 1;
    if (profile.streak.currentStreak > profile.streak.longestStreak) {
      profile.streak.longestStreak = profile.streak.currentStreak;
    }
  } else {
    // Se rompio la racha o es primera vez
    profile.streak.currentStreak = 1;
  }
  profile.streak.lastScanDate = today;

  // Daily challenge check
  if (profile.dailyChallengeLastDate !== today) {
    // Generar nuevo challenge
    const classes: AnimalClass[] = ["mammal", "bird", "reptile", "amphibian", "insect"];
    profile.dailyChallengeTarget = classes[Math.floor(Math.random() * classes.length)];
    profile.dailyChallengeLastDate = today;
    profile.dailyChallengeCompleted = false;
  }

  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  return { profile, leveledUp, previousLevel };
}

// Mark achievement as unlocked
export async function unlockAchievement(achievementId: string): Promise<void> {
  const profile = await getProfile();
  const achievement = profile.achievements.find((a) => a.id === achievementId);
  if (achievement && !achievement.unlockedAt) {
    achievement.unlockedAt = new Date().toISOString();
    // Bonus XP for achievements
    profile.xp += 15;
    profile.level = Math.floor(profile.xp / 100) + 1;
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  }
}

// Daily challenge
export async function getDailyChallenge(): Promise<{
  target: AnimalClass;
  completed: boolean;
}> {
  const profile = await getProfile();
  const today = getTodayDate();

  if (profile.dailyChallengeLastDate !== today || !profile.dailyChallengeTarget) {
    const classes: AnimalClass[] = ["mammal", "bird", "reptile", "amphibian", "insect"];
    profile.dailyChallengeTarget = classes[Math.floor(Math.random() * classes.length)];
    profile.dailyChallengeLastDate = today;
    profile.dailyChallengeCompleted = false;
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
  }

  return {
    target: profile.dailyChallengeTarget!,
    completed: profile.dailyChallengeCompleted || false,
  };
}

export async function completeDailyChallenge(): Promise<void> {
  const profile = await getProfile();
  profile.dailyChallengeCompleted = true;
  profile.xp += 50; // Bonus XP
  profile.level = Math.floor(profile.xp / 100) + 1;
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

// --- API Key ---

export async function getApiKey(): Promise<string | null> {
  return AsyncStorage.getItem(KEYS.API_KEY);
}

export async function setApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.API_KEY, key);
}

// --- Reset ---

export async function resetAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.COLLECTION, KEYS.PROFILE]);
}
