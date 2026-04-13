import { AnimalData, ScanResult } from "@/types/animal";
import { MOCK_ANIMALS } from "@/constants/mockAnimals";
import { getApiKey } from "./storage";

// Prompt de sistema para Claude Vision
const SYSTEM_PROMPT = `Eres un experto biologo y zoologo. Tu trabajo es identificar animales a partir de fotos.

DEBES responder SOLO con un JSON valido, sin texto adicional, con esta estructura exacta:
{
  "identified": true/false,
  "confidence": 0.0-1.0,
  "commonName": "nombre comun en espanol",
  "scientificName": "nombre cientifico",
  "animalClass": "mammal|bird|reptile|amphibian|fish|insect|arachnid|crustacean|mollusk",
  "rarity": "common|uncommon|rare|legendary",
  "conservationStatus": "LC|NT|VU|EN|CR|EW|EX",
  "dangerLevel": "safe|caution|dangerous|deadly",
  "diet": "descripcion breve de dieta",
  "habitat": "habitat natural",
  "size": "rango de tamano",
  "weight": "rango de peso",
  "lifespan": "esperanza de vida",
  "reproduction": "tipo y detalles",
  "speed": "velocidad maxima (si aplica)",
  "funFact": "dato curioso fascinante",
  "humanImpact": "impacto humano sobre la especie",
  "region": "region geografica"
}

Si la raza es identificable, incluye la raza en commonName (ej: "Husky Siberiano" no solo "Perro").
Si no puedes identificar un animal en la imagen, responde: {"identified": false}
Rarity: common = mascotas/animales urbanos, uncommon = silvestres comunes, rare = dificiles de ver, legendary = extremadamente raros o iconicos.`;

export async function identifyAnimal(
  base64Image: string
): Promise<ScanResult> {
  const apiKey = await getApiKey();

  if (!apiKey) {
    // Sin API key: devolver animal mock aleatorio
    return mockIdentification();
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: base64Image,
                },
              },
              {
                type: "text",
                text: "Identifica este animal. Responde SOLO con el JSON especificado.",
              },
            ],
          },
        ],
        system: SYSTEM_PROMPT,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("API Error:", errText);
      return { success: false, error: "Error de API: " + response.status };
    }

    const data = await response.json();
    const textContent = data.content?.[0]?.text;

    if (!textContent) {
      return { success: false, error: "Respuesta vacia de la IA" };
    }

    const parsed = JSON.parse(textContent);

    if (!parsed.identified) {
      return { success: false, error: "No se pudo identificar un animal en la imagen" };
    }

    const animal: AnimalData = {
      id: "a_" + Date.now(),
      commonName: parsed.commonName,
      scientificName: parsed.scientificName,
      animalClass: parsed.animalClass,
      rarity: parsed.rarity,
      conservationStatus: parsed.conservationStatus,
      dangerLevel: parsed.dangerLevel,
      diet: parsed.diet,
      habitat: parsed.habitat,
      size: parsed.size,
      weight: parsed.weight,
      lifespan: parsed.lifespan,
      reproduction: parsed.reproduction,
      speed: parsed.speed,
      funFact: parsed.funFact,
      humanImpact: parsed.humanImpact,
      region: parsed.region,
    };

    return {
      success: true,
      animal,
      confidence: parsed.confidence,
    };
  } catch (err: any) {
    console.error("Identification error:", err);
    return { success: false, error: err.message || "Error desconocido" };
  }
}

// Mock para cuando no hay API key
function mockIdentification(): ScanResult {
  const randomAnimal =
    MOCK_ANIMALS[Math.floor(Math.random() * MOCK_ANIMALS.length)];
  return {
    success: true,
    animal: { ...randomAnimal, id: "a_" + Date.now() },
    confidence: 0.85 + Math.random() * 0.14,
  };
}
