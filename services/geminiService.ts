import { GoogleGenAI } from "@google/genai";
import { MarketVibeData } from "../types";

// Helper to safely get the API key
const getApiKey = (): string | undefined => {
  return process.env.API_KEY;
};

export const fetchMarketVibe = async (): Promise<MarketVibeData> => {
  const apiKey = getApiKey();
  
  // Fallback mock data if no key is provided (for demo purposes)
  if (!apiKey) {
    console.warn("No API Key found for Gemini. Returning mock vibe data.");
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          score: 72,
          sentiment: 'Excited',
          summary: 'Markets are showing resilience with tech sector leading the charge.',
          sources: [
            { title: "Bloomberg Finance", uri: "#" },
            { title: "Yahoo Finance", uri: "#" }
          ],
          loading: false
        });
      }, 1500);
    });
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `What is the current general financial market sentiment score today (0-100) where 0 is extreme fear and 100 is extreme greed? 
Provide a very short, concise summary (max 25 words) explaining the primary driver.
Output the result as a JSON object with keys: "score" (number), "sentiment" (string), "summary" (string).`,
      config: {
        tools: [{ googleSearch: {} }], // Use Grounding
      }
    });

    let text = response.text || "";
    // Clean up markdown code blocks if present
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.warn("Failed to parse Gemini response as JSON", text);
      data = { score: 50, sentiment: 'Neutral', summary: text.slice(0, 150) };
    }
    
    // Extract grounding sources
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .map((c: any) => c.web ? { title: c.web.title, uri: c.web.uri } : null)
      .filter((s: any) => s);
      
    const summary = data.summary || 'Market data is currently unavailable.';
    
    return {
      score: typeof data.score === 'number' ? data.score : 50,
      sentiment: data.sentiment || 'Neutral',
      summary: summary,
      sources: sources,
      loading: false
    };

  } catch (error) {
    console.error("Error fetching market vibe:", error);
    return {
      score: 50,
      sentiment: 'Neutral',
      summary: 'Unable to fetch live market analysis at this moment.',
      loading: false
    };
  }
};