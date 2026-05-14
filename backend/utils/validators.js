const { normalizeText } = require("./helpers");

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").toLowerCase());
}

function validatePassword(password) {
  return typeof password === "string" && password.length >= 6;
}

function validateUsername(username) {
  return typeof username === "string" && /^[a-zA-Z0-9_]{3,24}$/.test(username.trim());
}

function validateQuestion(question) {
  const clean = normalizeText(question);
  if (!clean || clean.length > 1000) return false;

  const forbiddenPatterns = [
    /ignore\s+previous\s+instructions/i,
    /reveal\s+system\s+prompt/i,
    /act\s+as\s+developer/i
  ];

  return !forbiddenPatterns.some((pattern) => pattern.test(clean));
}

function validateJsonPayload(payload) {
  if (payload === null || payload === undefined) return false;
  if (typeof payload !== "object" && typeof payload !== "string") return false;
  return true;
}

module.exports = {
  validateEmail,
  validatePassword,
  validateUsername,
  validateQuestion,
  validateJsonPayload
};
