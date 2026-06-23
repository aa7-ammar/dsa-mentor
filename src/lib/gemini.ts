import "server-only";
import { GoogleGenAI, type Schema } from "@google/genai";

/* ----------------------------------------------------------------------------
 *  Thin wrapper around the unified Google Gen AI SDK (@google/genai).
 *  Everything runs server-side only so the API key is never exposed.
 *  Three capabilities:
 *    - generateText:       one-shot completion
 *    - generateStructured: JSON-mode output validated against a schema
 *    - streamText:         token-by-token streaming for the chat tutor
 * -------------------------------------------------------------------------- */

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function isAiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set — AI features are disabled.");
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

export type ChatTurn = { role: "user" | "model"; text: string };

function toContents(history: ChatTurn[]) {
  return history.map((t) => ({ role: t.role, parts: [{ text: t.text }] }));
}

export async function generateText(opts: {
  system: string;
  prompt: string;
  temperature?: number;
}): Promise<string> {
  const res = await getClient().models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    config: {
      systemInstruction: opts.system,
      temperature: opts.temperature ?? 0.7,
    },
  });
  return res.text ?? "";
}

export async function generateStructured<T>(opts: {
  system: string;
  prompt: string;
  schema: Schema;
  temperature?: number;
}): Promise<T> {
  const res = await getClient().models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    config: {
      systemInstruction: opts.system,
      temperature: opts.temperature ?? 0.4,
      responseMimeType: "application/json",
      responseSchema: opts.schema,
    },
  });
  const raw = (res.text ?? "").trim();
  // Defensive parse: strip accidental code fences before JSON.parse.
  const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  return JSON.parse(cleaned) as T;
}

/** Returns a web ReadableStream of UTF-8 text chunks for streaming responses. */
export async function streamText(opts: {
  system: string;
  history: ChatTurn[];
  temperature?: number;
}): Promise<ReadableStream<Uint8Array>> {
  const result = await getClient().models.generateContentStream({
    model: MODEL,
    contents: toContents(opts.history),
    config: {
      systemInstruction: opts.system,
      temperature: opts.temperature ?? 0.7,
    },
  });

  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of result) {
          const text = chunk.text;
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode("\n\n[stream error: " + (err as Error).message + "]")
        );
      } finally {
        controller.close();
      }
    },
  });
}
