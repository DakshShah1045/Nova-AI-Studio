const { getUserByToken } = require("./services/authService");

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: "Missing auth token" });
    }

    const user = await getUserByToken(token);
    if (!user) {
      return res.status(401).json({ error: "Invalid token" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(500).json({ error: "Authentication middleware failed" });
  }
}

function approvedOnly(req, res, next) {
  if (req.user.status !== "approved") {
    return res
      .status(403)
      .json({ error: "Your account is pending approval. Access is restricted until approved." });
  }
  return next();
}

function adminMiddleware(req, res, next) {
  const adminKey = process.env.ADMIN_KEY;
  const incoming = req.headers["x-admin-key"];
  if (!adminKey) {
    return res.status(500).json({ error: "ADMIN_KEY is not configured" });
  }
  if (!incoming || incoming !== adminKey) {
    return res.status(401).json({ error: "Unauthorized admin request" });
  }
  return next();
}

module.exports = {
  authMiddleware,
  approvedOnly,
  adminMiddleware
};
