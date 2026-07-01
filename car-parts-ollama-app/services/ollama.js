require("dotenv").config();

const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434/api/generate";
const MODEL = process.env.OLLAMA_MODEL || "qwen2.5:3b";

async function callOllama(prompt) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      stream: false
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Ollama request failed");
  }

  return data.response.trim();
}

async function translateInquiry(input) {
  const prompt = `
You are helping a Singapore car parts business.

Translate the following customer inquiry into concise supplier-friendly Simplified Chinese.

Fields:
Brand: ${input.brand || ""}
Model: ${input.model || ""}
Year: ${input.year || ""}
Part Name: ${input.partName || ""}
Part Number: ${input.partNumber || ""}
Inquiry: ${input.inquiry || ""}

Rules:
- Use natural Chinese suitable for a parts supplier
- Keep it concise
- Include the part number if provided
- Return only the final Chinese text
`;

  return callOllama(prompt);
}

async function parseSupplierReply(replyCn) {
  const prompt = `
You are helping a Singapore car parts business.

Read this Chinese supplier reply and return valid JSON only.

Use exactly this JSON schema:
{
  "english_summary": "",
  "condition": "",
  "price_rmb": null,
  "lead_time": "",
  "shipping": "",
  "warranty": "",
  "remarks": ""
}

Rules:
- english_summary should be concise English
- condition should be one of: Original, OEM, Aftermarket, Used, Rebuilt, Unknown
- price_rmb should be a number if found, otherwise null
- lead_time should be text if found
- shipping should be text if found
- warranty should be text if found
- remarks should be extra useful notes
- Return JSON only, no markdown

Supplier reply:
${replyCn}
`;

  const raw = await callOllama(prompt);

  try {
    return JSON.parse(raw);
  } catch (err) {
    return {
      english_summary: raw,
      condition: "Unknown",
      price_rmb: null,
      lead_time: "",
      shipping: "",
      warranty: "",
      remarks: "JSON parse fallback used"
    };
  }
}

function convertRmbToSgd(rmb, exchangeRate) {
  if (!rmb || !exchangeRate) return null;
  return Number((Number(rmb) / Number(exchangeRate)).toFixed(2));
}

module.exports = {
  translateInquiry,
  parseSupplierReply,
  convertRmbToSgd
};