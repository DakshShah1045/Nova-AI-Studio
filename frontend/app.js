const API_BASE = "";
const authToken = localStorage.getItem("authToken") || "";
const MAX_HISTORY_LENGTH = 20; // Keep last 20 messages (10 exchanges)

const fileInputEl = document.getElementById("fileInput");
const jsonInputEl = document.getElementById("jsonInput");
const websiteUrlInputEl = document.getElementById("websiteUrlInput");
const chatbotNameInputEl = document.getElementById("chatbotNameInput");
const chatbotIdInputEl = document.getElementById("chatbotIdInput");
const uploadStatusEl = document.getElementById("uploadStatus");
const activeChatbotIdEl = document.getElementById("activeChatbotId");
const chatBoxEl = document.getElementById("chatBox");
const questionInputEl = document.getElementById("questionInput");
const chatStatusEl = document.getElementById("chatStatus");
const userBadgeEl = document.getElementById("userBadge");
const scrapeBtnEl = document.getElementById("scrapeBtn");

function ensureAuth() {
  if (!authToken) {
    window.location.href = "/";
    return false;
  }
  return true;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatBotText(rawText) {
  // Use marked for full markdown rendering
  return marked.parse(rawText || "");
}

// Conversation history management
function getChatHistoryKey(chatbotId) {
  return `chat_history_${chatbotId}`;
}

function saveChatHistory(chatbotId, messages) {
  try {
    const history = messages.slice(-MAX_HISTORY_LENGTH); // Keep only recent messages
    localStorage.setItem(getChatHistoryKey(chatbotId), JSON.stringify(history));
  } catch (error) {
    console.warn('Failed to save chat history:', error);
  }
}

function loadChatHistory(chatbotId) {
  try {
    const stored = localStorage.getItem(getChatHistoryKey(chatbotId));
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load chat history:', error);
    return [];
  }
}

function clearChatHistory(chatbotId) {
  try {
    localStorage.removeItem(getChatHistoryKey(chatbotId));
  } catch (error) {
    console.warn('Failed to clear chat history:', error);
  }
}

function loadConversationIntoChat(chatbotId) {
  const history = loadChatHistory(chatbotId);
  chatBoxEl.innerHTML = ''; // Clear current messages
  
  history.forEach(msg => {
    addMsg(msg.role, msg.text);
  });
}

function addMsg(role, text, isLoading = false, chatbotId = null) {
  const div = document.createElement("div");
  div.className = `msg ${role}${isLoading ? ' loading' : ''}`;

  if (!isLoading) {
    const label = document.createElement("div");
    label.className = "msg-label";
    label.textContent = role === "user" ? "You" : "AI Assistant";

    const content = document.createElement("div");
    content.className = "msg-content";
    if (role === "bot") {
      content.innerHTML = formatBotText(text);
    } else {
      content.textContent = text;
    }

    div.appendChild(label);
    div.appendChild(content);

    // Save to history if chatbotId provided and not loading
    if (chatbotId) {
      const history = loadChatHistory(chatbotId);
      history.push({ role, text, timestamp: Date.now() });
      saveChatHistory(chatbotId, history);
    }
  } else {
    // Loading indicator
    const loading = document.createElement("div");
    loading.className = "loading-indicator";
    loading.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    div.appendChild(loading);
  }

  chatBoxEl.appendChild(div);
  chatBoxEl.scrollTo({ top: chatBoxEl.scrollHeight, behavior: 'smooth' });
  return div;
}

async function api(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`
    },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function loadProfile() {
  if (!ensureAuth()) return;
  const response = await fetch(`${API_BASE}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${authToken}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    localStorage.removeItem("authToken");
    window.location.href = "/";
    return;
  }
  if (data.user.status !== "approved") {
    window.location.href = "/";
    return;
  }
  userBadgeEl.textContent = `${data.user.username || data.user.email} `;
}

async function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch (error) {
    return false;
  }
}

async function parseFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/api/parse-file`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`
    },
    body: formData
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "File parsing failed");
  return data.content;
}

fileInputEl.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  uploadStatusEl.textContent = "Parsing file...";
  try {
    const content = await parseFile(file);
    if (file.name.endsWith(".json")) {
      jsonInputEl.value = JSON.stringify(content, null, 2);
    } else {
      jsonInputEl.value = JSON.stringify({ content });
    }
    uploadStatusEl.textContent = `File parsed successfully (${file.name})`;
  } catch (error) {
    uploadStatusEl.textContent = `Parse error: ${error.message}`;
  }
});

document.getElementById("uploadBtn").addEventListener("click", async () => {
  uploadStatusEl.textContent = "Processing upload...";
  try {
    const parsed = JSON.parse(jsonInputEl.value);
    const data = await api("/api/upload", {
      jsonData: parsed,
      chatbotId: chatbotIdInputEl.value || undefined,
      botName: chatbotNameInputEl.value || undefined
    });
    uploadStatusEl.textContent = `Uploaded. chatbotId: ${data.chatbotId}${data.botName ? `, botName: ${data.botName}` : ""}, chunks: ${data.chunkCount}`;
    activeChatbotIdEl.value = data.chatbotId;
  } catch (error) {
    uploadStatusEl.textContent = error.message;
  }
});

scrapeBtnEl.addEventListener("click", async () => {
  const url = websiteUrlInputEl.value.trim();
  const chatbotId = chatbotIdInputEl.value.trim() || undefined;
  const botName = chatbotNameInputEl.value.trim() || undefined;
  if (!url || !isValidUrl(url)) {
    uploadStatusEl.textContent = "Please enter a valid https:// website URL.";
    return;
  }

  uploadStatusEl.textContent = "Scraping website and training chatbot...";
  try {
    const data = await api("/api/scrape", { url, chatbotId, botName });
    uploadStatusEl.textContent = `Scraped ${data.pagesScraped} page(s). chatbotId: ${data.chatbotId}${data.botName ? `, botName: ${data.botName}` : ""}, chunks: ${data.chunkCount}`;
    activeChatbotIdEl.value = data.chatbotId;
  } catch (error) {
    uploadStatusEl.textContent = error.message;
  }
});

document.getElementById("sendBtn").addEventListener("click", async () => {
  const question = questionInputEl.value.trim();
  const chatbotId = activeChatbotIdEl.value.trim();
  if (!question || !chatbotId) return;

  addMsg("user", question, false, chatbotId);
  questionInputEl.value = "";
  chatStatusEl.textContent = "";

  // Load conversation history for context
  const conversationHistory = loadChatHistory(chatbotId);

  // Add loading message
  const loadingMsg = addMsg("bot", "", true);

  try {
    const data = await api("/api/chat", { question, chatbotId, conversationHistory });
    // Remove loading message
    chatBoxEl.removeChild(loadingMsg);
    addMsg("bot", data.answer, false, chatbotId);
  } catch (error) {
    // Remove loading message
    chatBoxEl.removeChild(loadingMsg);
    addMsg("bot", `Error: ${error.message}`, false, chatbotId);
  }
});

activeChatbotIdEl.addEventListener("change", () => {
  const chatbotId = activeChatbotIdEl.value.trim();
  if (chatbotId) {
    loadConversationIntoChat(chatbotId);
  } else {
    chatBoxEl.innerHTML = '';
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  // Clear all chat histories on logout
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith('chat_history_')) {
      localStorage.removeItem(key);
    }
  });
  localStorage.removeItem("authToken");
  window.location.href = "/";
});

loadProfile();
