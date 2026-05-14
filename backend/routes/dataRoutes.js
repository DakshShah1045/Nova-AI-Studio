const express = require("express");
const multer = require("multer");
const { uploadJson, parseFileUpload, scrapeWebsiteAndUpload } = require("../controllers/uploadController");
const { chat, publicChat, publicChatbotInfo } = require("../controllers/chatController");
const { authMiddleware, approvedOnly } = require("../middleware");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/upload", authMiddleware, approvedOnly, uploadJson);
router.post("/parse-file", authMiddleware, approvedOnly, upload.single("file"), parseFileUpload);
router.post("/scrape", authMiddleware, approvedOnly, scrapeWebsiteAndUpload);
router.post("/chat", authMiddleware, approvedOnly, chat);
router.post("/public/chat", publicChat);
router.get("/public/chatbot/:chatbotId", publicChatbotInfo);

module.exports = router;
