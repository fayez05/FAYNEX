/* ==================================================
   GEMINI
   Asks the AI of Google (https://ai.google.dev/gemini-api).
   The key stays on the server. On the free plan, Google may
   read what is sent, so it must never have personal data.
================================================== */

import { config } from "./config.js";
import { ApiError } from "./errors.js";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

// Do not wait forever for an answer
const TIMEOUT = 45 * 1000;

const unavailable = () => new ApiError(503, "ASSISTANT_UNAVAILABLE", "errors.assistantUnavailable");


/* ==================== Send ==================== */

async function askGemini(method, { instructions, contents, ...generationConfig }) {

    if (!config.GEMINI_API_KEY) {
        throw unavailable();
    }

    let response;

    try {
        response = await fetch(`${API_URL}${config.GEMINI_MODEL}:${method}`, {
            method: "POST",
            headers: { "x-goog-api-key": config.GEMINI_API_KEY, "Content-Type": "application/json" },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: instructions }] },
                contents,
                // These answers need no long thinking, and the customer is waiting
                generationConfig: { thinkingConfig: { thinkingLevel: "low" }, ...generationConfig }
            }),
            signal: AbortSignal.timeout(TIMEOUT)
        });
    } catch (error) {
        console.error(`Gemini did not answer: ${error.message}`);
        throw unavailable();
    }

    // The free limit of the minute or the day has ended
    if (response.status === 429) {
        throw new ApiError(503, "ASSISTANT_BUSY", "errors.assistantBusy");
    }

    if (!response.ok) {
        const { error } = await response.json().catch(() => ({}));

        console.error(`Gemini answered ${response.status} ${error?.status ?? ""}`);
        throw unavailable();
    }

    return response;
}

// The text of one part of the answer, without the thinking
function getText({ candidates }) {
    return (candidates?.[0]?.content?.parts ?? [])
        .filter(part => part.text && !part.thought)
        .map(part => part.text)
        .join("");
}


/* ==================== Answers ==================== */

// The answer, piece by piece while it is written
export async function* streamAnswer(question) {

    const response = await askGemini("streamGenerateContent?alt=sse", question);
    const decoder = new TextDecoder();
    let waiting = "";
    let hasText = false;

    try {
        for await (const bytes of response.body) {

            waiting += decoder.decode(bytes, { stream: true });

            // Every line is "data: {...}". The last one can be incomplete.
            const lines = waiting.split(/\r?\n/);
            waiting = lines.pop();

            for (const line of lines.filter(line => line.startsWith("data:"))) {
                const text = getText(JSON.parse(line.slice("data:".length)));

                if (text) {
                    hasText = true;
                    yield text;
                }
            }
        }
    } catch (error) {
        console.error(`The answer of Gemini stopped: ${error.message}`);
        throw unavailable();
    }

    // Google refused the question, or sent nothing
    if (!hasText) {
        throw new ApiError(422, "ASSISTANT_NO_ANSWER", "errors.assistantNoAnswer");
    }
}

// An answer in JSON with a fixed shape
export async function getJsonAnswer(question, schema) {

    const response = await askGemini("generateContent", {
        ...question, responseMimeType: "application/json", responseSchema: schema
    });

    try {
        return JSON.parse(getText(await response.json()));
    } catch {
        console.error("Gemini sent wrong JSON");
        throw unavailable();
    }
}
