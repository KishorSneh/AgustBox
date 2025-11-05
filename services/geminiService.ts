import { GoogleGenAI, Type } from "@google/genai";

// Fix: Adhere to Gemini API guidelines by removing manual API key checks and initializing the client directly.
// The API key is assumed to be available in the environment via process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export async function extractTextFromImage(mimeType: string, base64Data: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { text: "Extract all text from this image. If no text is present, return an empty string." },
                    { inlineData: { mimeType, data: base64Data } }
                ]
            }
        });
        return response.text.trim();
    } catch (error) {
        console.error("Error extracting text from image:", error);
        throw new Error("Failed to perform OCR with Gemini.");
    }
}

export async function extractKeywordsFromText(text: string): Promise<string[]> {
    if (!text.trim()) return [];
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Extract up to 5 relevant keywords or tags from the following text. Ignore common words. Focus on specific nouns, concepts, or technologies. Text: "${text}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        keywords: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING
                            }
                        }
                    }
                }
            }
        });
        const jsonResponse = JSON.parse(response.text);
        return jsonResponse.keywords || [];
    } catch (error) {
        console.error("Error extracting keywords:", error);
        throw new Error("Failed to extract keywords with Gemini.");
    }
}