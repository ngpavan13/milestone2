// Server-only AI helper. Supports Gemini, OpenAI and Ollama behind one function.
// API keys come from environment variables and never reach the browser.
const TIMEOUT_MS = 30000;

export function getProvider() {
  return (process.env.AI_PROVIDER || "gemini").toLowerCase();
}

export function providerLabel() {
  const p = getProvider();
  return p === "openai" ? "OpenAI" : p === "ollama" ? "Ollama" : "Gemini";
}

export function aiConfigured() {
  const p = getProvider();
  if (p === "openai") return Boolean(process.env.OPENAI_API_KEY);
  if (p === "ollama") return Boolean(process.env.OLLAMA_BASE_URL);
  return Boolean(process.env.GEMINI_API_KEY);
}

function extractJSON(text) {
  const cleaned = String(text).replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The AI reply was not valid JSON.");
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function post(url, headers, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${providerLabel()} request failed (${res.status})`);
  return res.json();
}

export async function generateJSON({ system, prompt }) {
  const provider = getProvider();

  if (provider === "openai") {
    const data = await post(
      "https://api.openai.com/v1/chat/completions",
      { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      {
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }
    );
    return extractJSON(data.choices?.[0]?.message?.content ?? "");
  }

  if (provider === "ollama") {
    const base = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
    const data = await post(`${base}/api/chat`, {}, {
      model: process.env.OLLAMA_MODEL || "llama3.2",
      stream: false,
      format: "json",
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    });
    return extractJSON(data.message?.content ?? "");
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const data = await post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { "x-goog-api-key": process.env.GEMINI_API_KEY },
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
    }
  );
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  return extractJSON(text);
}
