
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

// Per guidelines, the API key is obtained exclusively from the environment variable `process.env.API_KEY`
// and is assumed to be pre-configured, valid, and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

interface CaptionResponse {
    caption: string;
    hashtags: string[];
}

export const generatePostCaption = async (prompt: string): Promise<CaptionResponse> => {
  try {
    const fullPrompt = `Based on the following keywords, generate a witty and engaging social media post.
Keywords: "${prompt}"`;
    
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: {
              type: Type.STRING,
              description: "A creative and engaging caption, under 250 characters. Use 1-2 relevant emojis."
            },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of 3-4 relevant, lowercase hashtags without the '#' symbol."
            }
          }
        }
      }
    });
    
    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error generating caption with Gemini API:", error);
    return { caption: "Failed to generate AI caption.", hashtags: [] };
  }
};

export const generateChatReply = async (conversationHistory: string): Promise<string> => {
  try {
    const fullPrompt = `You are a person in a chat conversation. Your name is not important.
Based on the provided chat history, generate a short, natural, and friendly reply as if you were the other person.
Keep your response under 15 words and use a casual, conversational tone. Do not use hashtags.

Conversation History:
---
${conversationHistory}
---

Your Reply:`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        temperature: 0.8,
        topP: 0.9,
      }
    });

    const replyText = response.text.trim();
    // Clean up potential unwanted characters from model response
    return replyText.replace(/\"/g, '');
  } catch (error) {
    console.error("Error generating chat reply with Gemini API:", error);
    // Provide a generic fallback reply on error
    return "Haha, that's interesting!";
  }
};
