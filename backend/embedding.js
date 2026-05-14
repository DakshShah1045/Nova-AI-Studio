const { GoogleGenAI } = require("@google/genai");

if (!process.env.GEMINI_API_KEY) {
  throw new Error(
    "Missing GEMINI_API_KEY. Add it to .env in project root or backend folder, then restart the server."
  );
}

const client = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function createEmbedding(text) {
  const response = await client.models.embedContent({
    model: process.env.EMBEDDING_MODEL || "gemini-embedding-001",
    contents: text
  });

  return response.embeddings[0].values;
}

function getGeminiClient() {
  return client;
}

module.exports = {
  createEmbedding,
  getGeminiClient
};
