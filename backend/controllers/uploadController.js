const { buildEmbeddedChunks } = require("../rag");
const { upsertDatasetForUser } = require("../services/chatbotService");
const { scrapeWebsite } = require("../services/websiteScraper");
const { validateJsonPayload } = require("../utils/validators");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

async function parseFile(fileBuffer, fileName) {
  if (fileName.endsWith(".json")) {
    try {
      return JSON.parse(fileBuffer.toString());
    } catch (err) {
      throw new Error("Invalid JSON file");
    }
  }

  if (fileName.endsWith(".pdf")) {
    const pdfData = await pdfParse(fileBuffer);
    return { content: pdfData.text };
  }

  if (fileName.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return { content: result.value };
  }

  throw new Error("Unsupported file format. Use JSON, PDF, or DOCX.");
}

async function uploadJson(req, res) {
  try {
    const { jsonData, chatbotId, botName } = req.body || {};
    if (!validateJsonPayload(jsonData)) {
      return res.status(400).json({ error: "Invalid jsonData payload" });
    }

    const chunks = await buildEmbeddedChunks(jsonData);
    if (!chunks.length) {
      return res.status(400).json({ error: "Uploaded data is too small to chunk" });
    }

    const saved = await upsertDatasetForUser(req.user.id, chunks, chatbotId, botName);
    return res.status(200).json({
      message: "Upload processed successfully",
      chatbotId: saved.chatbotId,
      botName: saved.botName,
      chunkCount: chunks.length
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Upload failed" });
  }
}

async function parseFileUpload(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const content = await parseFile(req.file.buffer, req.file.originalname);
    return res.status(200).json({ content });
  } catch (error) {
    return res.status(400).json({ error: error.message || "File parsing failed" });
  }
}

async function scrapeWebsiteAndUpload(req, res) {
  try {
    const { url, chatbotId, botName } = req.body || {};
    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch (error) {
      return res.status(400).json({ error: "Invalid URL format" });
    }

    if (parsedUrl.protocol !== "https:") {
      return res.status(400).json({ error: "Only https:// URLs are supported" });
    }

    const scraped = await scrapeWebsite(parsedUrl.toString(), {
      maxPages: Number(process.env.SCRAPE_MAX_PAGES || 5),
      maxTextChars: Number(process.env.SCRAPE_MAX_TEXT_CHARS || 20000),
      maxLinksPerPage: Number(process.env.SCRAPE_MAX_LINKS_PER_PAGE || 10)
    });

    const chunks = await buildEmbeddedChunks({ content: scraped.text });
    if (!chunks.length) {
      return res.status(400).json({ error: "Scraped content is too small to index" });
    }

    const saved = await upsertDatasetForUser(req.user.id, chunks, chatbotId, botName);
    return res.status(200).json({
      message: "Website scraped and chatbot trained successfully",
      chatbotId: saved.chatbotId,
      botName: saved.botName,
      chunkCount: chunks.length,
      pagesScraped: scraped.pagesScraped
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Website scrape failed" });
  }
}

module.exports = {
  uploadJson,
  parseFileUpload,
  scrapeWebsiteAndUpload
};
