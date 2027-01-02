const { MIN_RELEVANCE_SCORE } = require("../config/classifier");

const TOP_ARTICLES_LIMIT = 5;

function rankArticles(articles) {
  if (!Array.isArray(articles)) {
    throw new Error("Articles must be an array");
  }

  // 1. Keep only relevant articles.
  const relevantArticles = articles.filter(
    (article) =>
      typeof article.relevanceScore === "number" &&
      article.relevanceScore >= MIN_RELEVANCE_SCORE,
  );

  // 2. Sort by relevance score (highest first).
  const rankedArticles = [...relevantArticles].sort(
    (a, b) => b.relevanceScore - a.relevanceScore,
  );

  // 3. Select the top five.
  const topArticles = rankedArticles.slice(0, TOP_ARTICLES_LIMIT);

  console.log(`Articles received: ${articles.length}`);
  console.log(`Relevant articles: ${relevantArticles.length}`);
  console.log(`Selected top articles: ${topArticles.length}`);

  return topArticles;
}

module.exports = {
  rankArticles,
};
