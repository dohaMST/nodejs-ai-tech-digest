// fetches and parses those feeds, then normalizes the articles.
const Parser = require("rss-parser");
const { RSS_FEEDS } = require("../config/feeds");

const parser = new Parser();

function normalizeDate(dateString) {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (Number.isNaN(date.getDate())) return null;

  return date.toISOString();
}
function normalizeArticle(item, sourceName) {
  return {
    title: item.title,
    url: item.link,
    source: sourceName,
    description: item.contentSnippet ?? item.description ?? item.content ?? "",
    publishedAt: normalizeDate(item.isoDate ?? item.pubDate),
  };
}

async function fetchFeed(feed, limitPerFeed) {
  try {
    const parsedFeed = await parser.parseURL(feed.url);

    const articles = parsedFeed.items
      .slice(0, limitPerFeed) // Limit the number of articles
      .map((item) => normalizeArticle(item, feed.name)) // Normalize every article
      .filter((item) => item.title && item.url); // Remove articles without a title or URL
    return articles;
  } catch (error) {
    console.error(`Failed to fetch ${feed.name}`, error.message);
    return [];
  }
}

async function fetchRssArticles({ feeds = RSS_FEEDS, limitPerFeed = 10 } = {}) {
  if (!Array.isArray(feeds)) throw new Error("feeds must be an array");
  if (!Number.isInteger(limitPerFeed) || limitPerFeed < 1)
    throw new Error("limitPerFeed must be a postive integer");

  const results = await Promise.all(
    feeds.map((feed) => fetchFeed(feed, limitPerFeed)),
  );

  return results.flat();
}
module.exports = { fetchRssArticles };
