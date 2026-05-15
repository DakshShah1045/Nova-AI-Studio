const { createEmbedding, getGeminiClient } = require("./embedding");
const { normalizeText, jsonToText } = require("./utils/helpers");

function chunkText(rawText, maxWords = 180) {
  const text = normalizeText(rawText);
  const words = text.split(" ").filter(Boolean);
  const chunks = [];

  for (let i = 0; i < words.length; i += maxWords) {
    chunks.push(words.slice(i, i + maxWords).join(" "));
  }

  return chunks.filter((chunk) => chunk.length > 20);
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB) + 1e-8);
}

async function buildEmbeddedChunks(jsonPayload) {
  const asText = jsonToText(jsonPayload);
  const chunks = chunkText(asText);

  const withEmbeddings = [];
  for (const chunk of chunks) {
    const embedding = await createEmbedding(chunk);
    withEmbeddings.push({ text: chunk, embedding });
  }

  return withEmbeddings;
}

function getTopMatches(queryEmbedding, chunks, topK = 5) {
  const scored = chunks.map((chunk) => ({
    text: chunk.text,
    score: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}

function isGreetingOnly(question) {
  const text = normalizeText(question).toLowerCase();
  return /^(hi|hello|hey|yo|good morning|good afternoon|good evening)$/.test(text);
}

async function generateGroundedAnswer(question, retrievedChunks, conversationHistory = []) {
  if (isGreetingOnly(question)) {
    return "Hey! I am ready to help. Go ahead and I will solve your issues . ";
  }

  const topScore = retrievedChunks[0]?.score ?? 0;
  const minSimilarity = Number(process.env.MIN_SIMILARITY || 0.2);
  if (!retrievedChunks.length || topScore < minSimilarity) {
    return "Not available in provided data";
  }

  const client = getGeminiClient();
  const context = retrievedChunks.map((c, idx) => `Chunk ${idx + 1}: ${c.text}`).join("\n\n");
  const maxContextChars = Number(process.env.MAX_CONTEXT_CHARS || 5000);
  const boundedContext = context.slice(0, maxContextChars);

  // Build conversation context from history
  let conversationContext = "";
  if (conversationHistory.length > 0) {
    const recentHistory = conversationHistory.slice(-10); // Last 10 messages for context
    conversationContext = "\n\nPrevious conversation:\n" + 
      recentHistory.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}`).join("\n") + "\n";
  }

  const prompt = [
    "You are a company employee answering a customer on behalf of the company.",
    "Answer naturally and clearly, with a warm professional tone.",
    "Use ONLY the provided context for factual claims.",
    "Do not make up any facts that are not in context.",
    "Speak as an official company representative who understands the customer’s needs.",
    "Do not mention chunk source labels like Chunk 1 or Chunk 2 in the answer.",
    "Whenever helpful, format your answer using markdown-style bullet points, headings, and short paragraphs for readability.",
    "For recommendation questions (best plan, what should I choose, what can I do), infer the best-fit answer from the available options in context.",
    "When recommending, explain your reasoning briefly using context facts only.",
    "If data is partially available, give a useful best-fit answer and clearly state assumptions.",
    "If the answer is not present in context at all, reply exactly: Not available in provided data",
    "Consider the conversation history for context and follow-up questions.",
    "",
    `Context:\n${boundedContext}`,
    conversationContext,
    "",
    `Question: ${question}`
  ].join("\n");

  const completion = await client.models.generateContent({
    model: process.env.CHAT_MODEL || "gemini-2.0-flash",
    contents: prompt,
    config: {
      temperature: 0.1
    }
  });

  return completion.text?.trim() || "No such information is present in company's data.";
}

module.exports = {
  chunkText,
  buildEmbeddedChunks,
  getTopMatches,
  generateGroundedAnswer
};
