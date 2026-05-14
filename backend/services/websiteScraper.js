const cheerio = require("cheerio");
const { normalizeText } = require("../utils/helpers");

function extractTextFromHtml(html) {
  const $ = cheerio.load(html, { decodeEntities: true });
  $("script, style, noscript, iframe, header, footer, nav, form").remove();
  const body = $("body");
  if (!body.length) {
    return "";
  }
  const text = body.text();
  return normalizeText(text);
}

function isSameDomain(url, rootUrl) {
  try {
    const base = new URL(rootUrl);
    const target = new URL(url, rootUrl);
    return base.origin === target.origin;
  } catch {
    return false;
  }
}

function getPageLinks(html, rootUrl, maxLinks = 12) {
  const $ = cheerio.load(html);
  const links = new Set();
  const base = new URL(rootUrl);

  $("a[href]").each((_, element) => {
    let href = $(element).attr("href") || "";
    href = href.trim();
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }

    try {
      const absoluteUrl = new URL(href, base).toString();
      if (isSameDomain(absoluteUrl, rootUrl)) {
        links.add(absoluteUrl.split("#")[0]);
      }
    } catch {
      return;
    }
  });

  return Array.from(links).slice(0, maxLinks);
}

async function fetchPageHtml(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; NovaBot/1.0; +https://example.com)"
    },
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch page: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function scrapeWebsite(rootUrl, options = {}) {
  const {
    maxPages = 5,
    maxTextChars = 20000,
    maxLinksPerPage = 10
  } = options;

  const visited = new Set();
  const queue = [rootUrl];
  let extractedText = "";
  let pagesScraped = 0;

  while (queue.length > 0 && pagesScraped < maxPages) {
    const url = queue.shift();
    if (visited.has(url)) {
      continue;
    }

    visited.add(url);
    let html;
    try {
      html = await fetchPageHtml(url);
    } catch (_error) {
      continue;
    }

    const pageText = extractTextFromHtml(html);
    if (pageText) {
      extractedText += pageText + "\n\n";
      pagesScraped += 1;
    }

    if (extractedText.length >= maxTextChars) {
      break;
    }

    if (pagesScraped < maxPages) {
      const links = getPageLinks(html, rootUrl, maxLinksPerPage);
      links.forEach((link) => {
        if (!visited.has(link) && queue.length < maxPages * 2) {
          queue.push(link);
        }
      });
    }
  }

  const normalized = normalizeText(extractedText).slice(0, maxTextChars);
  if (!normalized.trim()) {
    throw new Error("Unable to extract useful text from the website.");
  }

  return {
    text: normalized,
    pagesScraped: Math.min(pagesScraped, maxPages),
    pageCount: pagesScraped,
    visited: Array.from(visited)
  };
}

module.exports = {
  scrapeWebsite
};
