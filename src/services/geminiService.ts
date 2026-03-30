import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeStartupIdea(idea: any) {
  const model = "gemini-3-flash-preview";
  const prompt = `You are a startup expert. Analyze this idea and return JSON with idea_score, risk_score, strengths, weaknesses, and suggestions.
  Startup Details:
  Name: ${idea.name}
  Description: ${idea.description}
  Industry: ${idea.industry}
  Stage: ${idea.stage}
  Target Market: ${idea.targetMarket}
  Business Model: ${idea.businessModel}`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          idea_score: { type: Type.NUMBER },
          risk_score: { type: Type.NUMBER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["idea_score", "risk_score", "strengths", "weaknesses", "suggestions"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getWeeklyFeedback(progress: any, startup: any) {
  const model = "gemini-3-flash-preview";
  const prompt = `You are a startup mentor. Based on this weekly progress, give performance feedback and next 3 actions.
  Startup: ${startup.name} (${startup.industry})
  Week: ${progress.week}
  Goals: ${progress.goals}
  Completed Tasks: ${progress.completedTasks}
  Blockers: ${progress.blockers}
  Revenue: ${progress.revenue}
  Users: ${progress.usersCount}`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          performance_feedback: { type: Type.STRING },
          growth_suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          next_actions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Next 3 action steps" }
        },
        required: ["performance_feedback", "growth_suggestions", "next_actions"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function getMatchScore(startup1: any, startup2: any) {
  const model = "gemini-3-flash-preview";
  const prompt = `Analyze the synergy between these two startups and return a match score (0-100) and a reason.
  Startup 1: ${startup1.name} (${startup1.industry}, ${startup1.stage}) - ${startup1.description}
  Startup 2: ${startup2.name} (${startup2.industry}, ${startup2.stage}) - ${startup2.description}`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          match_score: { type: Type.NUMBER },
          reason: { type: Type.STRING }
        },
        required: ["match_score", "reason"]
      }
    }
  });

  return JSON.parse(response.text);
}
