const fs = require("fs/promises");
const path = require("path");

const STORE_PATH = path.join(__dirname, "..", "data", "store.json");

async function readStore() {
  const raw = await fs.readFile(STORE_PATH, "utf-8");
  return JSON.parse(raw);
}

async function writeStore(nextStore) {
  await fs.writeFile(STORE_PATH, JSON.stringify(nextStore, null, 2), "utf-8");
}

module.exports = {
  readStore,
  writeStore
};
