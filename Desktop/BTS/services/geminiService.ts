
import { GoogleGenAI, Type } from "@google/genai";
import { MenuItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getFreshRecommendations(menuItems: MenuItem[]): Promise<string> {
  try {
    const menuString = menuItems.map(m => `${m.name}: ${m.description}`).join('\n');
    const prompt = `Given the following menu items from a chef, write a very short, appetizing 1-sentence recommendation for a customer looking for something "Fresh and Unique" today:
    
    ${menuString}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Today's freshest pick: Our seasonal specialties are waiting for you.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Treat yourself to our chef's signature fresh ingredients today.";
  }
}

export async function getChefDescription(specialty: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a short, professional and warm 20-word bio for a chef whose specialty is ${specialty}. Focus on their passion for freshness.`,
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });
    return response.text || "Dedicated to providing the highest quality fresh ingredients in every dish.";
  } catch (error) {
    return "Passionate about culinary excellence and seasonal flavors.";
  }
}
