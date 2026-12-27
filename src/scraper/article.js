const cheerio = require("cheerio");
const { JSDOM } = require("jsdom");

async function extractArticleContent(article) {
  let dom;

  try {
    // 1. Fetch the webpage
    const response = await fetch(article.url, {
      headers: {
        "User-Agent": "TechDigestBot/1.0",
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    // 2. Retrieve the HTML
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("text/html")) {
      throw new Error("URL did not return an HTML document");
    }

    const html = await response.text();

    // 3. Parse HTML using Cheerio
    const $ = cheerio.load(html);

    // Remove unnecessary elements
    $("script, style, noscript").remove();

    const cleanedHtml = $.html();

    // 4. Convert HTML into a DOM document
    dom = new JSDOM(cleanedHtml, {
      url: article.url,
    });

    // 5. Extract readable article content
    const { Readability } = await import("@mozilla/readability");

    const reader = new Readability(dom.window.document);
    const parsedArticle = reader.parse();

    if (!parsedArticle || !parsedArticle.textContent.trim()) {
      throw new Error("Could not extract readable article content");
    }

    const content = parsedArticle.textContent.replace(/\s+/g, " ").trim();

    // 6. Return the updated article
    return {
      ...article,
      content,
    };
  } catch (error) {
    console.error(`Failed to extract ${article.url}:`, error.message);

    // Keep the original article and its RSS description
    return article;
  } finally {
    // Release the DOM resources
    dom?.window.close();
  }
}

module.exports = { extractArticleContent };
