
import { GoogleGenAI, Type } from "@google/genai";
import { AIPlanResponse, Frequency, TimeOfDay } from "../types";

const apiKey = process.env.API_KEY || '';

// Safely initialize GenAI only if key exists, handled in hook
const createGenAI = () => new GoogleGenAI({ apiKey });

export const generateRoutinePlan = async (goal: string): Promise<AIPlanResponse> => {
  if (!apiKey) {
      throw new Error("API Key is missing.");
  }

  const ai = createGenAI();
  
  const systemInstruction = `
    You are an expert productivity coach. 
    Your goal is to create a realistic, sustainable routine plan for a user based on their stated goal.
    Return the response in a structured JSON format.
    
    Rules:
    1. 'daysOfWeek' must be an array of integers representing days (0=Sun, 1=Mon, ... 6=Sat). Be specific (e.g. gym might be Mon/Wed/Fri).
    2. 'timeOfDay' must be one of: 'morning', 'afternoon', 'evening', 'anytime'.
    3. 'duration' should be an estimated time in minutes (e.g., 15, 30, 60).
    4. Categories should be general like 'Health', 'Work', 'Mindfulness', 'Skill'.
    5. Icon should be a simple emoji.
    6. Limit routines to 3-6 items.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `My goal is: ${goal}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          routines: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                frequency: { type: Type.STRING, enum: ['daily', 'weekly', 'monthly'] },
                daysOfWeek: { 
                    type: Type.ARRAY, 
                    items: { type: Type.INTEGER },
                    description: "Array of integers 0-6 where 0 is Sunday, 6 is Saturday"
                },
                timeOfDay: { type: Type.STRING, enum: ['morning', 'afternoon', 'evening', 'anytime'] },
                duration: { type: Type.INTEGER, description: "Duration in minutes" },
                category: { type: Type.STRING },
                icon: { type: Type.STRING }
              }
            }
          },
          advice: { type: Type.STRING }
        }
      }
    }
  });

  if (response.text) {
      return JSON.parse(response.text) as AIPlanResponse;
  }
  
  throw new Error("Failed to generate plan");
};
