const { registerUser, loginUser, listUsers, setUserStatus } = require("../services/authService");
const { validateEmail, validatePassword, validateUsername } = require("../utils/validators");

async function register(req, res) {
  try {
    const { email, username, password } = req.body || {};
    if (!validateEmail(email) || !validateUsername(username) || !validatePassword(password)) {
      return res
        .status(400)
        .json({ error: "Invalid email/username/password. Username: 3-24 chars (letters, numbers, _)." });
    }

    const user = await registerUser(email, username, password);
    return res.status(201).json({ user });
  } catch (error) {
    return res.status(400).json({ error: error.message || "Registration failed" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!validateEmail(email) || !validatePassword(password)) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const user = await loginUser(email, password);
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(401).json({ error: error.message || "Login failed" });
  }
}

async function me(req, res) {
  return res.status(200).json({
    user: {
      id: req.user.id,
      email: req.user.email,
      username: req.user.username || "",
      status: req.user.status || "pending"
    }
  });
}

async function adminListUsers(_req, res) {
  try {
    const users = await listUsers();
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Failed to load users" });
  }
}

async function adminSetUserStatus(req, res) {
  try {
    const { userId } = req.params;
    const { status } = req.body || {};
    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ error: "Status must be approved, rejected, or pending" });
    }
    const user = await setUserStatus(userId, status);
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(400).json({ error: error.message || "Failed to update user status" });
  }
}

module.exports = {
  register,
  login,
  me,
  adminListUsers,
  adminSetUserStatus
};
