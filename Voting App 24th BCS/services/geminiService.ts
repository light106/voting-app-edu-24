import { GoogleGenAI } from "@google/genai";
import { Election } from "../types";

const getApiKey = (): string => {
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_KEY) {
      // @ts-ignore
      return import.meta.env.VITE_API_KEY;
    }
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.API_KEY) {
        // @ts-ignore
        return import.meta.env.API_KEY;
    }
  } catch {}

  try {
    if (typeof process !== 'undefined' && process.env) {
      return process.env.API_KEY || process.env.VITE_API_KEY || process.env.REACT_APP_API_KEY || '';
    }
  } catch {}

  return '';
};

const createClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("API Key not found for Gemini");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateElectionAnalysis = async (electionData: Election): Promise<string> => {
  const client = createClient();
  if (!client) return "এআই বিশ্লেষণ ব্যবহারের জন্য API Key প্রয়োজন।";

  const prompt = `
    You are an election analyst for the 24th BCS Education Cadre Association.
    Analyze the following election data and provide a concise summary in Bengali (Bangla).
    
    Election Title: ${electionData.title}
    Total Voters: ${electionData.totalVoters}
    
    Candidates:
    ${electionData.candidates.map(c => `- ${c.name}: ${c.voteCount} votes`).join('\n')}

    Please highlight the leading candidate, the vote margin, and the voter turnout percentage.
    Keep the tone professional and neutral.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "বিশ্লেষণ তৈরি করা সম্ভব হয়নি।";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "সার্ভার ত্রুটির কারণে বিশ্লেষণ দেখানো যাচ্ছে না।";
  }
};