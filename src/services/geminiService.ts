/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { Message, Persona } from "../types";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Please check your secrets.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function sendMessage(
  persona: Persona,
  history: Message[],
  message: string
) {
  const ai = getAI();
  
  // Format history for the chat model
  // Note: Gemini chat expects roles 'user' and 'model'
  const chatHistory = history.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: persona.systemPrompt,
      temperature: 0.8,
    },
    // We don't pass history here if we want to manaully send it, 
    // but chats.create supports history.
    history: chatHistory,
  });

  try {
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function* sendMessageStream(
  persona: Persona,
  history: Message[],
  message: string
) {
  const ai = getAI();
  
  const chatHistory = history.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));

  const chat = ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: persona.systemPrompt,
      temperature: 0.8,
    },
    history: chatHistory,
  });

  try {
    const stream = await chat.sendMessageStream({ message });
    for await (const chunk of stream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error: any) {
    console.error("Gemini API Stream Error:", error);
    throw error;
  }
}
