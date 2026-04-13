// Mapeo de emojis por especie comun — fallback visual cuando no hay pixel art generado
// En v2 estos seran sprites reales .png

export const SPRITE_MAP: Record<string, string> = {
  // Mamiferos domesticos
  "perro": "🐕",
  "gato": "🐈",
  "conejo": "🐇",
  "hamster": "🐹",
  "caballo": "🐴",
  "vaca": "🐄",
  "cerdo": "🐷",
  "oveja": "🐑",
  "cabra": "🐐",

  // Mamiferos salvajes
  "zorro": "🦊",
  "lobo": "🐺",
  "oso": "🐻",
  "leon": "🦁",
  "tigre": "🐅",
  "jaguar": "🐆",
  "elefante": "🐘",
  "jirafa": "🦒",
  "cebra": "🦓",
  "rinoceronte": "🦏",
  "hipopotamo": "🦛",
  "mono": "🐒",
  "gorila": "🦍",
  "panda": "🐼",
  "koala": "🐨",
  "canguro": "🦘",
  "mapache": "🦝",
  "nutria": "🦦",
  "perezoso": "🦥",
  "erizo": "🦔",
  "murcielago": "🦇",
  "ballena": "🐋",
  "delfin": "🐬",
  "foca": "🦭",

  // Aves
  "aguila": "🦅",
  "buho": "🦉",
  "loro": "🦜",
  "pinguino": "🐧",
  "flamenco": "🦩",
  "pavo real": "🦚",
  "paloma": "🕊️",
  "tucan": "🐦",
  "colibri": "🐦",
  "condor": "🦅",

  // Reptiles
  "lagartija": "🦎",
  "iguana": "🦎",
  "camaleon": "🦎",
  "cocodrilo": "🐊",
  "tortuga": "🐢",
  "serpiente": "🐍",
  "gecko": "🦎",

  // Anfibios
  "rana": "🐸",
  "sapo": "🐸",
  "salamandra": "🦎",

  // Insectos
  "mariposa": "🦋",
  "abeja": "🐝",
  "mariquita": "🐞",
  "hormiga": "🐜",
  "escarabajo": "🪲",
  "libelula": "🪰",
  "grillo": "🦗",

  // Aracnidos
  "arana": "🕷️",
  "escorpion": "🦂",

  // Marinos
  "tiburon": "🦈",
  "pulpo": "🐙",
  "medusa": "🪼",
  "cangrejo": "🦀",
  "langosta": "🦞",
  "estrella de mar": "⭐",
  "caballito de mar": "🐟",
  "pez payaso": "🐠",
  "pez globo": "🐡",
};

export function getSpriteForAnimal(name: string): string {
  const lower = name.toLowerCase();
  // Busca coincidencia exacta
  if (SPRITE_MAP[lower]) return SPRITE_MAP[lower];
  // Busca coincidencia parcial
  for (const [key, emoji] of Object.entries(SPRITE_MAP)) {
    if (lower.includes(key) || key.includes(lower)) return emoji;
  }
  // Fallback
  return "🐾";
}
