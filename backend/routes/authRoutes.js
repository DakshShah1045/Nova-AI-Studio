const express = require("express");
const {
  register,
  login,
  me,
  adminListUsers,
  adminSetUserStatus
} = require("../controllers/authController");
const { authMiddleware, adminMiddleware } = require("../middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authMiddleware, me);
router.get("/admin/users", adminMiddleware, adminListUsers);
router.post("/admin/users/:userId/status", adminMiddleware, adminSetUserStatus);

module.exports = router;
