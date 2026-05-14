(function () {
  const script = document.currentScript;
  const chatbotId = script?.dataset?.chatbotId;
  const rawBotName = script?.dataset?.botName;
  const themeAttr = (script?.dataset?.theme || "light").toLowerCase();
  const primaryColor = script?.dataset?.primaryColor || "#2563eb";
  const scriptOrigin = script?.src ? new URL(script.src, window.location.href).origin : null;
  const apiBase = script?.dataset?.apiBase || scriptOrigin || window.location.origin;

  if (!chatbotId) {
    console.error("Widget requires data-chatbot-id");
    return;
  }

  const themeClass = themeAttr === "dark" ? "dark" : "light";
  const botName = rawBotName?.trim() || "AI Assistant";

  const style = document.createElement("style");
  style.textContent = `
    .ai-chatbot-button {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 999999;
      background: ${primaryColor};
      color: #fff;
      border: none;
      border-radius: 50%;
      width: 60px;
      height: 60px;
      cursor: pointer;
      box-shadow: 0 16px 40px rgba(0,0,0,0.18);
      font-size: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .ai-chatbot-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 20px 46px rgba(0,0,0,0.22);
    }
    .ai-chatbot-window {
      position: fixed;
      right: 20px;
      bottom: 90px;
      width: 380px;
      height: 540px;
      display: none;
      z-index: 999999;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 22px 60px rgba(15, 23, 42, 0.24);
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
      display: flex;
      flex-direction: column;
      background: var(--ai-bg);
      border: 1px solid var(--ai-border);
    }
    .ai-chatbot-window.light {
      --ai-bg: #ffffff;
      --ai-surface: #f8fbff;
      --ai-border: rgba(37, 99, 235, 0.18);
      --ai-text: #0f172a;
      --ai-secondary: #475569;
      --ai-alt: #eef2ff;
    }
    .ai-chatbot-window.dark {
      --ai-bg: #0f172a;
      --ai-surface: #111827;
      --ai-border: rgba(148, 163, 184, 0.24);
      --ai-text: #e2e8f0;
      --ai-secondary: #94a3b8;
      --ai-alt: #1e293b;
    }
    .ai-chatbot-header {
      background: ${primaryColor};
      color: #fff;
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .ai-chatbot-title-group {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .ai-chatbot-title {
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .ai-chatbot-subtitle {
      font-size: 12px;
      opacity: 0.9;
    }
    .ai-chatbot-minimize {
      width: 36px;
      height: 36px;
      background: rgba(255,255,255,0.18);
      border: none;
      border-radius: 12px;
      color: #fff;
      cursor: pointer;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ai-chatbot-status {
      font-size: 12px;
      color: rgba(255,255,255,0.92);
      opacity: 0.95;
    }
    .ai-chatbot-messages {
      flex: 1;
      padding: 18px;
      background: var(--ai-surface);
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ai-chatbot-msg {
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 82%;
      padding: 12px 14px;
      border-radius: 18px;
      line-height: 1.6;
      word-break: break-word;
      white-space: pre-wrap;
    }
    .ai-chatbot-msg.user {
      background: rgba(37, 99, 235, 0.12);
      align-self: flex-end;
      color: var(--ai-text);
      border-bottom-right-radius: 6px;
    }
    .ai-chatbot-msg.bot {
      background: rgba(34, 197, 94, 0.12);
      align-self: flex-start;
      color: var(--ai-text);
      border-bottom-left-radius: 6px;
    }
    .ai-chatbot-msg-label {
      font-size: 11px;
      color: var(--ai-secondary);
      text-transform: uppercase;
      letter-spacing: 0.14em;
    }
    .ai-chatbot-msg-content {
      font-size: 14px;
      color: var(--ai-text);
      white-space: pre-wrap;
    }
    .ai-chatbot-composer {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 16px;
      border-top: 1px solid rgba(148,163,184,0.18);
      background: var(--ai-bg);
    }
    .ai-chatbot-input {
      flex: 1;
      min-width: 0;
      padding: 14px 16px;
      border: 1px solid rgba(148,163,184,0.22);
      border-radius: 14px;
      background: var(--ai-alt);
      color: var(--ai-text);
      font-size: 14px;
      box-sizing: border-box;
    }
    .ai-chatbot-input::placeholder {
      color: rgba(148,163,184,0.9);
    }
    .ai-chatbot-send {
      flex-shrink: 0;
      padding: 14px 18px;
      min-width: 90px;
      border: none;
      border-radius: 14px;
      background: ${primaryColor};
      color: #fff;
      font-weight: 700;
      cursor: pointer;
    }
    .ai-chatbot-send:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
    .ai-chatbot-loading {
      position: absolute;
      left: 50%;
      top: -10px;
      transform: translateX(-50%);
      font-size: 12px;
      color: var(--ai-text);
      background: rgba(255,255,255,0.9);
      padding: 4px 10px;
      border-radius: 999px;
      box-shadow: 0 8px 16px rgba(15, 23, 42, 0.08);
    }
    @media (max-width: 520px) {
      .ai-chatbot-window {
        width: calc(100vw - 24px);
        height: 72vh;
        right: 12px;
        bottom: 80px;
      }
      .ai-chatbot-button {
        right: 14px;
        bottom: 14px;
      }
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.className = "ai-chatbot-button";
  button.innerHTML = "💬";
  button.title = "Open chat";

  const windowEl = document.createElement("div");
  windowEl.className = `ai-chatbot-window ${themeClass}`;

  const header = document.createElement("div");
  header.className = "ai-chatbot-header";
  const titleGroup = document.createElement("div");
  titleGroup.className = "ai-chatbot-title-group";
  const titleEl = document.createElement("div");
  titleEl.className = "ai-chatbot-title";
  titleEl.textContent = botName;
  const subtitleEl = document.createElement("div");
  subtitleEl.className = "ai-chatbot-subtitle";
  subtitleEl.textContent = "Ask anything about your data.";
  titleGroup.appendChild(titleEl);
  titleGroup.appendChild(subtitleEl);

  const minimizeBtn = document.createElement("button");
  minimizeBtn.className = "ai-chatbot-minimize";
  minimizeBtn.innerHTML = "−";
  minimizeBtn.title = "Minimize chat";

  header.appendChild(titleGroup);
  header.appendChild(minimizeBtn);

  const messagesEl = document.createElement("div");
  messagesEl.className = "ai-chatbot-messages";

  const composer = document.createElement("div");
  composer.className = "ai-chatbot-composer";
  const inputEl = document.createElement("input");
  inputEl.className = "ai-chatbot-input";
  inputEl.placeholder = "Type your question...";
  inputEl.type = "text";
  const sendBtn = document.createElement("button");
  sendBtn.className = "ai-chatbot-send";
  sendBtn.textContent = "Send";

  composer.appendChild(inputEl);
  composer.appendChild(sendBtn);

  windowEl.appendChild(header);
  windowEl.appendChild(messagesEl);
  windowEl.appendChild(composer);

  function formatInline(text) {
    return text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/__(.+?)__/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/_(.+?)_/g, "<em>$1</em>");
  }

  function formatHeader(line) {
    const match = line.match(/^(#{1,6})\s+(.*)$/);
    if (!match) return null;
    const level = Math.min(match[1].length, 3);
    return `<h${level}>${formatInline(match[2].trim())}</h${level}>`;
  }

  function formatText(text) {
    if (!text) return "";
    const escaped = String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const cleaned = escaped
      .replace(/\(Chunk\s*\d+(?:\s*,\s*\d+)*\)/gi, "")
      .replace(/\bChunk\s*\d+(?:\s*,\s*\d+)*\b/gi, "");

    const paragraphs = cleaned.split(/\r?\n\s*\r?\n/).map((para) => {
      const lines = para.split(/\r?\n/).map((line) => line.trim());
      const header = formatHeader(lines[0] || "");
      if (header && lines.length === 1) {
        return header;
      }
      if (lines.every((line) => /^([-*]|\d+\.)\s+/.test(line))) {
        const listItems = lines
          .map((line) => line.replace(/^([-*]|\d+\.)\s+/, ""))
          .map(formatInline)
          .map((item) => `<li>${item}</li>`)
          .join("");
        return `<ul>${listItems}</ul>`;
      }
      return lines.map((line) => {
        const headerLine = formatHeader(line);
        return headerLine || formatInline(line);
      }).join("<br>");
    });

    return `<p>${paragraphs.join("</p><p>")}</p>`;
  }

  function addMessage(role, text) {
    const msgDiv = document.createElement("div");
    msgDiv.className = `ai-chatbot-msg ${role}`;

    const label = document.createElement("div");
    label.className = "ai-chatbot-msg-label";
    label.textContent = role === "user" ? "You" : botName;

    const content = document.createElement("div");
    content.className = "ai-chatbot-msg-content";
    content.innerHTML = formatText(text);

    msgDiv.appendChild(label);
    msgDiv.appendChild(content);
    messagesEl.appendChild(msgDiv);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function loadMetadata() {
    if (rawBotName) {
      return;
    }

    try {
      const res = await fetch(`${apiBase}/api/public/chatbot/${encodeURIComponent(chatbotId)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data.botName) {
        titleEl.textContent = data.botName;
      }
    } catch (error) {
      // ignore metadata failures
    }
  }

  async function sendMessage() {
    const question = inputEl.value.trim();
    if (!question) return;
    addMessage("user", question);
    inputEl.value = "";
    sendBtn.disabled = true;
    sendBtn.textContent = "Sending...";

    try {
      const res = await fetch(`${apiBase}/api/public/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatbotId, question })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get response");
      addMessage("bot", data.answer);
    } catch (error) {
      addMessage("bot", `Error: ${error.message}`);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = "Send";
    }
  }

  button.addEventListener("click", () => {
    windowEl.style.display = windowEl.style.display === "flex" ? "none" : "flex";
    if (windowEl.style.display === "flex") {
      inputEl.focus();
    }
  });

  minimizeBtn.addEventListener("click", () => {
    windowEl.style.display = "none";
  });

  sendBtn.addEventListener("click", sendMessage);
  inputEl.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });

  document.body.appendChild(button);
  document.body.appendChild(windowEl);
  loadMetadata();
})();
