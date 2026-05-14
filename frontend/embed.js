const params = new URLSearchParams(window.location.search);
const chatbotId = params.get("chatbotId");
const botName = params.get("botName") || "Chatbot";

const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("q");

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

function add(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.innerHTML = `<strong>${role === "user" ? "You" : botName}:</strong> <span>${formatText(text)}</span>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

document.getElementById("send").addEventListener("click", async () => {
  const question = inputEl.value.trim();
  if (!question || !chatbotId) return;
  add("user", question);
  inputEl.value = "";

  try {
    const res = await fetch("/api/public/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatbotId, question })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed");
    add("bot", data.answer);
  } catch (error) {
    add("bot", `Error: ${error.message}`);
  }
});
