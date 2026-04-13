import { Audio } from "expo-av";
import type { Rarity } from "@/types/animal";

let soundEnabled = true;

// Sound objects cache
const sounds: Record<string, Audio.Sound | null> = {
  catch_common: null,
  catch_uncommon: null,
  catch_rare: null,
  catch_legendary: null,
  level_up: null,
  achievement: null,
  ui_tap: null,
};

export async function initSounds() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: false,
      staysActiveInBackground: false,
    });
  } catch (e) {
    console.log("Audio init skipped:", e);
  }
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

// Generate a simple beep tone programmatically is not possible in Expo
// Instead we'll use haptics as primary feedback and audio as enhancement
// For now, the sound functions are stubs that log - replace with real .mp3 files later

export async function playCatchSound(rarity: Rarity) {
  if (!soundEnabled) return;
  // Haptic feedback is the primary channel
  // Audio files would be loaded here:
  // const key = `catch_${rarity}`;
  // if (sounds[key]) await sounds[key]!.replayAsync();
  console.log(`[Sound] Catch: ${rarity}`);
}

export async function playLevelUp() {
  if (!soundEnabled) return;
  console.log("[Sound] Level Up!");
}

export async function playAchievement() {
  if (!soundEnabled) return;
  console.log("[Sound] Achievement!");
}

export async function playUITap() {
  if (!soundEnabled) return;
  // Intentionally lightweight - just haptic for now
}

// When real sound files are added to assets/sounds/:
// export async function loadSound(key: string, source: any) {
//   const { sound } = await Audio.Sound.createAsync(source);
//   sounds[key] = sound;
// }
//
// export async function unloadSounds() {
//   for (const s of Object.values(sounds)) {
//     if (s) await s.unloadAsync();
//   }
// }
