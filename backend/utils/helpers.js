const crypto = require("crypto");

function makeId(prefix) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function createToken() {
  return crypto.randomBytes(24).toString("hex");
}

function normalizeText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function jsonToText(data) {
  if (typeof data === "string") {
    return data;
  }

  return JSON.stringify(data, null, 2);
}

module.exports = {
  makeId,
  hashPassword,
  createToken,
  normalizeText,
  jsonToText
};
