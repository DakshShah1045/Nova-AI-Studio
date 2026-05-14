const { readStore, writeStore } = require("./storageService");
const { makeId, hashPassword, createToken } = require("../utils/helpers");

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    status: user.status || "pending",
    token: user.token
  };
}

async function registerUser(email, username, password) {
  const store = await readStore();
  const existing = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  const existingUsername = store.users.find(
    (u) => String(u.username || "").toLowerCase() === username.toLowerCase()
  );

  if (existing || existingUsername) {
    throw new Error("User already exists with this email/username");
  }

  const user = {
    id: makeId("usr"),
    email: email.toLowerCase(),
    username,
    passwordHash: hashPassword(password),
    token: createToken(),
    status: "pending",
    createdAt: new Date().toISOString()
  };

  store.users.push(user);
  await writeStore(store);

  return toPublicUser(user);
}

async function loginUser(email, password) {
  const store = await readStore();
  const user = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error("Invalid credentials");
  }

  if (!user.status) user.status = "pending";
  user.token = createToken();
  await writeStore(store);

  return toPublicUser(user);
}

async function getUserByToken(token) {
  const store = await readStore();
  const user = store.users.find((u) => u.token === token) || null;
  if (user && !user.status) {
    user.status = "pending";
    await writeStore(store);
  }
  return user;
}

async function listUsers() {
  const store = await readStore();
  let changed = false;
  const users = store.users.map((u) => {
    if (!u.status) {
      u.status = "pending";
      changed = true;
    }
    return {
      id: u.id,
      email: u.email,
      username: u.username || "",
      status: u.status,
      createdAt: u.createdAt
    };
  });
  if (changed) await writeStore(store);
  return users;
}

async function setUserStatus(userId, status) {
  const store = await readStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) throw new Error("User not found");
  user.status = status;
  await writeStore(store);
  return {
    id: user.id,
    email: user.email,
    username: user.username || "",
    status: user.status
  };
}

module.exports = {
  registerUser,
  loginUser,
  getUserByToken,
  listUsers,
  setUserStatus
};
