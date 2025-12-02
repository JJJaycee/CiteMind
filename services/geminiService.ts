import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { SYSTEM_PROMPT, ANALYSIS_METRICS_JSON_PROMPT, KNOWLEDGE_POINTS_PROMPT } from "../constants";
import { AnalysisMetrics } from "../types";

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzePaper = async (
  file: File, 
  apiKey: string
): Promise<{ text: string; metrics: AnalysisMetrics }> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const filePart = await fileToGenerativePart(file);

  // 1. Generate the Text Note
  const noteResponse: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [
        filePart,
        { text: SYSTEM_PROMPT }
      ]
    },
    config: {
      temperature: 0.2, // Low temperature for factual extraction
    }
  });

  const noteText = noteResponse.text || "无法生成笔记，请重试。";

  // 2. Generate the Metrics
  const metricsResponse: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      role: 'user',
      parts: [
        { text: `Based on this summary of a paper:\n\n${noteText}\n\n${ANALYSIS_METRICS_JSON_PROMPT}` }
      ]
    },
    config: {
      responseMimeType: 'application/json'
    }
  });

  let metrics: AnalysisMetrics = { relevance: 0, clarity: 0, innovation: 0, methodology: 0 };
  
  try {
    const jsonText = metricsResponse.text;
    if (jsonText) {
      metrics = JSON.parse(jsonText);
    }
  } catch (e) {
    console.error("Failed to parse metrics JSON", e);
  }

  return {
    text: noteText,
    metrics
  };
};

export const extractKnowledgePoints = async (file: File, apiKey: string): Promise<string> => {
    if (!apiKey) throw new Error("API Key is missing.");
    const ai = new GoogleGenAI({ apiKey });
    const filePart = await fileToGenerativePart(file);

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            role: 'user',
            parts: [filePart, { text: KNOWLEDGE_POINTS_PROMPT }]
        },
        config: {
            temperature: 0.2
        }
    });

    return response.text || "无法提取知识点。";
};

export const createChatSession = async (file: File, apiKey: string): Promise<Chat> => {
    if (!apiKey) throw new Error("API Key is missing.");
    const ai = new GoogleGenAI({ apiKey });
    const filePart = await fileToGenerativePart(file);

    // Initialize chat with the file in history to prime the context
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: [
            {
                role: 'user',
                parts: [filePart, { text: "请仔细阅读这篇文献，并准备回答我关于它的问题。请保持专业、准确。" }]
            },
            {
                role: 'model',
                parts: [{ text: "好的，我已经详细阅读了这篇文献。请随时提问，我会根据文献内容为您解答。" }]
            }
        ]
    });

    return chat;
};