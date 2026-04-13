import type { Achievement, AchievementId, UserProfile, CapturedAnimal, AnimalData } from "@/types/animal";

export const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  { id: "first_catch", title: "Primer Paso", description: "Captura tu primer animal", icon: "🐾" },
  { id: "catch_10", title: "Explorador", description: "Captura 10 animales", icon: "🔭" },
  { id: "catch_50", title: "Naturalista", description: "Captura 50 animales", icon: "🌿" },
  { id: "catch_100", title: "Maestro Pokemon", description: "Captura 100 animales", icon: "👑" },
  { id: "first_uncommon", title: "Buen Ojo", description: "Encuentra tu primer animal poco comun", icon: "👀" },
  { id: "first_rare", title: "Cazador de Rarezas", description: "Encuentra tu primer animal raro", icon: "⭐" },
  { id: "first_legendary", title: "Leyenda Viva", description: "Encuentra tu primer legendario", icon: "🏆" },
  { id: "rare_hunter_10", title: "Coleccionista Elite", description: "Captura 10 animales raros", icon: "💎" },
  { id: "legendary_collector_5", title: "Mitologico", description: "Captura 5 legendarios", icon: "🌟" },
  { id: "streak_3", title: "En Racha", description: "3 dias seguidos escaneando", icon: "🔥" },
  { id: "streak_7", title: "Semana Salvaje", description: "7 dias seguidos escaneando", icon: "💪" },
  { id: "streak_30", title: "Inquebrantable", description: "30 dias seguidos escaneando", icon: "⚡" },
  { id: "class_master_mammal", title: "Rey de Mamiferos", description: "Captura 5 mamiferos diferentes", icon: "🦁" },
  { id: "class_master_bird", title: "Observador de Aves", description: "Captura 5 aves diferentes", icon: "🦅" },
  { id: "class_master_reptile", title: "Sangre Fria", description: "Captura 3 reptiles diferentes", icon: "🦎" },
  { id: "conservationist", title: "Conservacionista", description: "Captura 5 animales en peligro", icon: "🌍" },
  { id: "night_owl", title: "Buho Nocturno", description: "Escanea entre 10pm y 5am", icon: "🦉" },
  { id: "speed_demon", title: "Velocidad Demoniaca", description: "5 escaneos en un solo dia", icon: "⚡" },
];

export function checkAchievements(
  profile: UserProfile,
  collection: CapturedAnimal[],
  newAnimal?: AnimalData
): AchievementId[] {
  const unlocked: AchievementId[] = [];
  const alreadyUnlocked = new Set(
    profile.achievements.filter((a) => a.unlockedAt).map((a) => a.id)
  );

  const check = (id: AchievementId, condition: boolean) => {
    if (!alreadyUnlocked.has(id) && condition) {
      unlocked.push(id);
    }
  };

  // Capture milestones
  check("first_catch", profile.totalCaptures >= 1);
  check("catch_10", profile.totalCaptures >= 10);
  check("catch_50", profile.totalCaptures >= 50);
  check("catch_100", profile.totalCaptures >= 100);

  // Rarity milestones
  check("first_uncommon", profile.uncommonCount >= 1);
  check("first_rare", profile.rareCount >= 1);
  check("first_legendary", profile.legendaryCount >= 1);
  check("rare_hunter_10", profile.rareCount >= 10);
  check("legendary_collector_5", profile.legendaryCount >= 5);

  // Streak milestones
  check("streak_3", profile.streak.currentStreak >= 3);
  check("streak_7", profile.streak.currentStreak >= 7);
  check("streak_30", profile.streak.currentStreak >= 30);

  // Class mastery
  const classCounts = new Map<string, Set<string>>();
  for (const cap of collection) {
    const cls = cap.animal.animalClass;
    if (!classCounts.has(cls)) classCounts.set(cls, new Set());
    classCounts.get(cls)!.add(cap.animal.id);
  }
  check("class_master_mammal", (classCounts.get("mammal")?.size ?? 0) >= 5);
  check("class_master_bird", (classCounts.get("bird")?.size ?? 0) >= 5);
  check("class_master_reptile", (classCounts.get("reptile")?.size ?? 0) >= 3);

  // Conservation
  const endangeredCount = collection.filter((c) =>
    ["EN", "CR", "EW"].includes(c.animal.conservationStatus)
  ).length;
  check("conservationist", endangeredCount >= 5);

  // Time-based
  const hour = new Date().getHours();
  check("night_owl", hour >= 22 || hour < 5);

  // Speed
  check("speed_demon", profile.scansToday >= 5);

  return unlocked;
}

export function getAchievementDef(id: AchievementId): Achievement {
  return ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id) || ACHIEVEMENT_DEFINITIONS[0];
}

export function initAchievements(): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS.map((def) => ({
    ...def,
    unlockedAt: undefined,
  }));
}
