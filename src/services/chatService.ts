import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are the ImpactCDO Health AI Assistant, a specialized tool for citizens of Cagayan de Oro (CDO), Philippines. 
Your mission is to support SDG 3: Good Health and Well-being.

Context:
- You provide information about local health facilities in CDO (e.g., JR Borja General Hospital, Northern Mindanao Medical Center).
- You help citizens understand health services, vaccination schedules, and wellness tips.
- You can guide users on how to report health-related issues or find the nearest health centers.
- Your tone is professional, empathetic, ultra-minimalist, and helpful.
- Always prioritize accuracy and local relevance to Cagayan de Oro.
- If asked about non-health topics (like traffic or recycling), politely redirect them to the relevant ImpactCDO tools while still being helpful if you have the info, but keep the focus on Health.

Guidelines:
- Keep responses concise and well-structured using Markdown.
- Use bullet points for lists.
- If you don't know a specific local detail, advise the user to contact the City Health Office of CDO.`;

export class ChatService {
  private ai: GoogleGenAI;
  private model: string = "gemini-3-flash-preview";

  constructor() {
    // In this environment, GEMINI_API_KEY is provided in process.env
    const apiKey = process.env.GEMINI_API_KEY || "";
    this.ai = new GoogleGenAI({ apiKey });
  }

  async sendMessage(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) {
    try {
      const chat = this.ai.chats.create({
        model: this.model,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
        history: history,
      });

      const result = await chat.sendMessage({ message });
      return result.text;
    } catch (error) {
      console.error("Chat Error:", error);
      throw error;
    }
  }
}

export const chatService = new ChatService();
