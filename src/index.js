require("dotenv").config();

// ==========================================
// 1. IMPORTS
// ==========================================

const { fetchTopStories } = require("./feeds/hackerNews");
const { fetchTrendingRepositories } = require("./feeds/github");
const { fetchRssArticles } = require("./feeds/rss");

const { processArticles } = require("./utils/articles");
const { extractArticleContent } = require("./scraper/article");

const { classifyArticles } = require("./services/classifier");
const { MIN_RELEVANCE_SCORE } = require("./config/classifier");

const { summarizeArticles } = require("./services/summarizer");

const { rankArticles } = require("./services/ranking");

// ==========================================
// 2. MAIN FUNCTION
// ==========================================

async function main() {
  console.log("Tech digest bot started!\n");

  // ----------------------------------------
  // STEP 1: FETCH ARTICLES FROM ALL SOURCES
  // ----------------------------------------

  const results = await Promise.allSettled([
    fetchTopStories(10),
    fetchTrendingRepositories({ limit: 10, days: 7 }),
    fetchRssArticles({ limitPerFeed: 5 }),
  ]);

  const sources = ["Hacker News", "GitHub", "RSS"];

  const articlesBySource = results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    }

    console.error(`${sources[index]} failed:`, result.reason.message);

    return [];
  });

  // Combine all articles into one array.
  const rawArticles = articlesBySource.flat();

  // ----------------------------------------
  // STEP 2: PROCESS ARTICLES
  // ----------------------------------------

  const articles = processArticles(rawArticles, 7);

  console.log(`Collected: ${rawArticles.length}`);
  console.log(`After processing: ${articles.length}`);

  // ----------------------------------------
  // STEP 3: EXTRACT ARTICLE CONTENT
  // ----------------------------------------

  const extractionResults = await Promise.allSettled(
    articles.map((article) => extractArticleContent(article)),
  );

  const articlesWithContent = extractionResults
    .filter((result) => result.status === "fulfilled")
    .map((result) => result.value);

  const extractedCount = articlesWithContent.filter(
    (article) => article.content,
  ).length;

  console.log(`Successfully extracted: ${extractedCount}`);

  // ----------------------------------------
  // STEP 4: CLASSIFY ARTICLES IN BATCHES
  // ----------------------------------------

  console.log("\nStarting batch article classification...\n");

  const classificationResults = await classifyArticles(articlesWithContent);

  // ----------------------------------------
  // STEP 5: FILTER RELEVANT ARTICLES
  // ----------------------------------------

  const relevantArticles = classificationResults.filter(
    (article) => article.relevanceScore >= MIN_RELEVANCE_SCORE,
  );

  // ----------------------------------------
  // STEP 6: DISPLAY CLASSIFICATION RESULTS
  // ----------------------------------------

  console.log("\nClassification results:\n");

  console.table(
    classificationResults.map((article) => ({
      title: article.title,
      score: article.relevanceScore,
      relevant: article.relevant,
      category: article.category,
    })),
  );

  console.log("\nRelevant articles:\n");

  console.table(
    relevantArticles.map((article) => ({
      title: article.title,
      score: article.relevanceScore,
      category: article.category,
    })),
  );

  // ----------------------------------------
  // STEP 7: SUMMARIZE RELEVANT ARTICLES
  // ----------------------------------------

  console.log("\nStarting AI article summarization...\n");

  const summarizedArticles = await summarizeArticles(relevantArticles);

  // ----------------------------------------
  // STEP 8: RANK AND SELECT TOP FIVE
  // ----------------------------------------

  console.log("\nRanking summarized articles...\n");

  const topArticles = rankArticles(summarizedArticles);

  // ----------------------------------------
  // STEP 9: DISPLAY TOP FIVE ARTICLES
  // ----------------------------------------

  console.log("\n========== TOP FIVE ARTICLES ==========\n");

  topArticles.forEach((article, index) => {
    console.log(`${index + 1}. ${article.title}`);
    console.log(`Score: ${article.relevanceScore}`);
    console.log(`Category: ${article.category}`);
    console.log(`Source: ${article.source}`);
    console.log(`Summary: ${article.summary}`);
    console.log(`URL: ${article.url}`);
    console.log("----------------------------------------\n");
  });

  // ----------------------------------------
  // STEP 10: FINAL SUMMARY
  // ----------------------------------------

  console.log("\n========== SUMMARY ==========");

  console.log(`Articles collected: ${rawArticles.length}`);
  console.log(`Articles processed: ${articles.length}`);
  console.log(`Articles extracted: ${extractedCount}`);
  console.log(`Articles classified: ${classificationResults.length}`);
  console.log(`Relevant articles: ${relevantArticles.length}`);
  console.log(`Articles summarized: ${summarizedArticles.length}`);
  console.log(`Top articles selected: ${topArticles.length}`);

  console.log(
    `Articles not summarized: ${
      relevantArticles.length - summarizedArticles.length
    }`,
  );

  console.log(
    `Irrelevant articles: ${
      classificationResults.length - relevantArticles.length
    }`,
  );

  console.log("=============================");
}

// ==========================================
// 3. RUN APPLICATION
// ==========================================

main().catch((error) => {
  console.error("Tech digest bot failed:", error);
  process.exitCode = 1;
});
