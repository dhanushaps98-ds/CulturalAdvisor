import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateItinerary = async (preferences: {
  interests: string[];
  budget: string;
  duration: number;
  groupType: string;
}) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Generate a detailed ${preferences.duration}-day cultural and ethical travel itinerary for Sri Lanka.
  Traveler Preferences:
  - Interests: ${preferences.interests.join(", ")}
  - Budget: ${preferences.budget}
  - Group Type: ${preferences.groupType}

  For each day, include:
  1. Destination name
  2. Ethical/Cultural tip (e.g., dress code, local customs)
  3. Activities that support local communities or conservation
  4. A "Hidden Gem" suggestion

  Format the response as a JSON object with a 'title' and an array of 'days', where each day has 'dayNumber', 'location', 'activities' (array of strings), 'culturalTip', and 'ethicalNote'.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dayNumber: { type: Type.INTEGER },
                location: { type: Type.STRING },
                activities: { type: Type.ARRAY, items: { type: Type.STRING } },
                culturalTip: { type: Type.STRING },
                ethicalNote: { type: Type.STRING },
              },
              required: ["dayNumber", "location", "activities", "culturalTip", "ethicalNote"],
            },
          },
        },
        required: ["title", "days"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
};

export const getCulturalInsights = async (location: string) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Provide deep cultural and ethical insights for a tourist visiting ${location}, Sri Lanka.
  Include:
  - Historical significance
  - Temple etiquette (if applicable)
  - Dress code
  - Photography rules
  - Local festival information
  - Responsible wildlife interaction guidelines (if applicable)
  - 3 key phrases in Sinhala and Tamil for polite interaction at this specific site.

  Format as Markdown.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text;
};
