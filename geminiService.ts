
import { GoogleGenAI, Type } from "@google/genai";
import { PortfolioItem, RiskProfile, UserGoal } from "./types";

const API_KEY = process.env.API_KEY || "";

export const getPortfolioAnalysis = async (
  portfolio: PortfolioItem[],
  riskProfile: RiskProfile,
  goals: UserGoal[]
) => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const portfolioText = portfolio
    .map(p => `${p.type}: ${p.name} (${p.symbol}) - Qty: ${p.quantity}, Avg Price: ₹${p.avgPrice}`)
    .join("\n");

  const goalsText = goals
    .map(g => `${g.name}: Target ₹${g.targetAmount} in ${g.timeHorizonYears} years`)
    .join("\n");

  const prompt = `
    Act as a professional Indian Investment Portfolio Analyst. 
    Analyze the following portfolio for an investor with a ${riskProfile} risk profile.
    
    Current Portfolio:
    ${portfolioText}
    
    Investor Goals:
    ${goalsText}
    
    Please provide a structured analysis including:
    1. A concise summary of current health.
    2. A diversification score (0-100).
    3. Sector exposure breakdown (Estimate based on standard Indian market sectors like Banking, IT, Pharma, FMCG).
    4. Risk assessment relative to their profile.
    5. Actionable recommendations (Hold, Sell, Buy more).
    6. Suggested new Indian stocks, mutual funds, or bonds that fit their goals.
    
    Use Google Search to ensure you have the latest context on the Indian market (Nifty 50 trends, sector performance).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            diversificationScore: { type: Type.NUMBER },
            sectorExposure: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sector: { type: Type.STRING },
                  percentage: { type: Type.NUMBER }
                },
                required: ["sector", "percentage"]
              }
            },
            riskAssessment: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            suggestedAdditions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ["name", "type", "reason"]
              }
            }
          },
          required: ["summary", "diversificationScore", "sectorExposure", "riskAssessment", "recommendations", "suggestedAdditions"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
