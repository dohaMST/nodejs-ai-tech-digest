const crypto = require("crypto");

function normalizeUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    url.hash = "";

    const trackingParams = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "fbclid",
      "gclid",
    ];

    trackingParams.forEach((param) => {
      url.searchParams.delete(param);
    });

    url.hostname = url.hostname.toLowerCase();

    if (url.pathname.length > 1) {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }

    return url.toString();
  } catch {
    return null;
  }
}

function normalizeArticle(item) {
  const url = normalizeUrl(item.url);
  const title = item.title?.trim();

  if (!url || !title || !item.source?.trim()) {
    return null;
  }

  const rawDate = item.publishedAt ?? item.createdAt ?? null;
  const date = rawDate ? new Date(rawDate) : null;

  const publishedAt =
    date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;

  const id = crypto.createHash("sha256").update(url).digest("hex");

  return {
    id,
    title,
    url,
    source: item.source,
    description: item.description ?? "",
    publishedAt,
    content: null,
    score: item.score ?? null,
    relevanceScore: null,
    summary: null,
  };
}

function validateArticle(article) {
  return (
    article &&
    typeof article.title === "string" &&
    article.title.trim().length > 0 &&
    typeof article.url === "string" &&
    normalizeUrl(article.url) !== null &&
    typeof article.source === "string" &&
    article.source.trim().length > 0
  );
}

function deduplicateArticles(articles) {
  const seenUrls = new Set();

  return articles.filter((article) => {
    if (seenUrls.has(article.url)) {
      return false;
    }

    seenUrls.add(article.url);
    return true;
  });
}

function filterRecentArticles(articles, days = 7) {
  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Days must be a positive integer");
  }

  const now = Date.now();
  const cutoffDate = now - days * 24 * 60 * 60 * 1000;

  return articles.filter((article) => {
    if (!article.publishedAt) {
      return false;
    }

    const articleDate = new Date(article.publishedAt).getTime();

    return (
      !Number.isNaN(articleDate) &&
      articleDate >= cutoffDate &&
      articleDate <= now
    );
  });
}

function processArticles(rawArticles, days = 7) {
  const normalized = rawArticles.map(normalizeArticle).filter(validateArticle);

  const unique = deduplicateArticles(normalized);

  return filterRecentArticles(unique, days);
}

module.exports = {
  normalizeUrl,
  normalizeArticle,
  validateArticle,
  deduplicateArticles,
  filterRecentArticles,
  processArticles,
};
