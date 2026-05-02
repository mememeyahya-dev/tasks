import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function suggestTaskGlyph(title: string, description: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest a single icon name from lucide-react that best represents this task: "${title}" (${description}). 
      Return ONLY the icon name (e.g., 'Book', 'Coffee', 'Code', 'Bell', 'CheckCircle'). 
      If unsure, return 'Circle'.`,
    });

    const text = response.text || "Circle";
    return text.trim().replace(/['"]/g, "");
  } catch (error) {
    console.error("Glyph generation error:", error);
    return "Circle";
  }
}
