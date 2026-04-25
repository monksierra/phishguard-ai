import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  riskScore: number; // 0-100
  riskLevel: 'Safe' | 'Low' | 'Medium' | 'High' | 'Critical';
  summary: string;
  suspiciousLinks: Array<{
    url: string;
    reason: string;
  }>;
  scamKeywords: Array<{
    keyword: string;
    context: string;
  }>;
  socialEngineeringPatterns: string[];
  safetySuggestions: string[];
}

export async function analyzeEmail(content: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following email content for phishing attempts, social engineering, and potential security risks. 
    Email Content:
    """
    ${content}
    """`,
    config: {
      systemInstruction: "You are a world-class cybersecurity expert specialized in email phishing detection. Analyze the input email and return a structured JSON report. Be precise and conservative - if unsure about a link, flag it with reasoning.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskScore: {
            type: Type.INTEGER,
            description: "A score from 0 to 100 representing the threat level.",
          },
          riskLevel: {
            type: Type.STRING,
            enum: ['Safe', 'Low', 'Medium', 'High', 'Critical'],
          },
          summary: {
            type: Type.STRING,
            description: "A brief professional summary of the analysis.",
          },
          suspiciousLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
            },
          },
          scamKeywords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                keyword: { type: Type.STRING },
                context: { type: Type.STRING },
              },
            },
          },
          socialEngineeringPatterns: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of psychological triggers detected like urgency, fear, authority, etc.",
          },
          safetySuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Actionable items for the user to stay safe.",
          },
        },
        required: ["riskScore", "riskLevel", "summary", "suspiciousLinks", "scamKeywords", "socialEngineeringPatterns", "safetySuggestions"],
      },
    },
  });

  const resultStr = response.text;
  if (!resultStr) {
    throw new Error("Failed to get analysis from AI.");
  }

  return JSON.parse(resultStr) as AnalysisResult;
}
