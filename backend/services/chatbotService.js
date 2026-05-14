const { readStore, writeStore } = require("./storageService");
const { makeId } = require("../utils/helpers");

async function upsertDatasetForUser(userId, embeddedChunks, chatbotIdInput, botNameInput) {
  const store = await readStore();
  const chatbotId = chatbotIdInput || makeId("bot");
  const botName = botNameInput?.trim() || `Chatbot ${chatbotId.slice(-6)}`;
  const now = new Date().toISOString();

  const botExists = store.chatbots.find((b) => b.chatbotId === chatbotId && b.userId === userId);
  if (!botExists) {
    store.chatbots.push({
      chatbotId,
      userId,
      botName,
      createdAt: now
    });
  } else if (botNameInput) {
    botExists.botName = botName;
  }

  const existingDataset = store.datasets.find((d) => d.userId === userId && d.chatbotId === chatbotId);
  if (existingDataset) {
    existingDataset.chunks = embeddedChunks;
    existingDataset.updatedAt = now;
    if (botNameInput) {
      existingDataset.botName = botName;
    }
  } else {
    store.datasets.push({
      id: makeId("dst"),
      userId,
      chatbotId,
      botName,
      chunks: embeddedChunks,
      updatedAt: now
    });
  }

  await writeStore(store);
  return { chatbotId, botName };
}

async function getDatasetForUser(userId, chatbotId) {
  const store = await readStore();
  return store.datasets.find((d) => d.userId === userId && d.chatbotId === chatbotId) || null;
}

async function getDatasetByChatbotId(chatbotId) {
  const store = await readStore();
  return store.datasets.find((d) => d.chatbotId === chatbotId) || null;
}

module.exports = {
  upsertDatasetForUser,
  getDatasetForUser,
  getDatasetByChatbotId
};
