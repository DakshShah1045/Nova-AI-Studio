const { createEmbedding } = require("../embedding");
const { getTopMatches, generateGroundedAnswer } = require("../rag");
const { getDatasetForUser, getDatasetByChatbotId } = require("../services/chatbotService");
const { validateQuestion } = require("../utils/validators");

async function chat(req, res) {
  try {
    const { question, chatbotId, conversationHistory = [] } = req.body || {};
    if (!validateQuestion(question)) {
      return res.status(400).json({ error: "Invalid or unsafe question" });
    }
    if (!chatbotId) {
      return res.status(400).json({ error: "chatbotId is required" });
    }

    const dataset = await getDatasetForUser(req.user.id, chatbotId);
    if (!dataset) {
      return res.status(404).json({ error: "No dataset found for this chatbotId/user" });
    }

    const queryEmbedding = await createEmbedding(question);
    const topMatches = getTopMatches(queryEmbedding, dataset.chunks, Number(process.env.TOP_K || 5));
    const answer = await generateGroundedAnswer(question, topMatches, conversationHistory);

    return res.status(200).json({ answer, sources: topMatches });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Chat failed" });
  }
}

async function publicChat(req, res) {
  try {
    const { question, chatbotId, conversationHistory = [] } = req.body || {};
    if (!validateQuestion(question)) {
      return res.status(400).json({ error: "Invalid or unsafe question" });
    }
    if (!chatbotId) {
      return res.status(400).json({ error: "chatbotId is required" });
    }

    const dataset = await getDatasetByChatbotId(chatbotId);
    if (!dataset) {
      return res.status(404).json({ error: "No dataset found for chatbotId" });
    }

    const queryEmbedding = await createEmbedding(question);
    const topMatches = getTopMatches(queryEmbedding, dataset.chunks, Number(process.env.TOP_K || 5));
    const answer = await generateGroundedAnswer(question, topMatches, conversationHistory);

    return res.status(200).json({ answer });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Public chat failed" });
  }
}

async function publicChatbotInfo(req, res) {
  try {
    const { chatbotId } = req.params || {};
    if (!chatbotId) {
      return res.status(400).json({ error: "chatbotId is required" });
    }

    const dataset = await getDatasetByChatbotId(chatbotId);
    if (!dataset) {
      return res.status(404).json({ error: "No dataset found for chatbotId" });
    }

    return res.status(200).json({ chatbotId, botName: dataset.botName || "Chatbot", updatedAt: dataset.updatedAt });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Public metadata failed" });
  }
}

module.exports = {
  chat,
  publicChat,
  publicChatbotInfo
};
