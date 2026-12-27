// const { fetchTopStories } = require("./feeds/hackerNews");
// const { fetchTrendingRepositories } = require("./feeds/github");
// const { fetchRssArticles } = require("./feeds/rss");
// const { processArticles } = require("./utils/articles");
// const { extractArticleContent } = require("./scraper/article");

// async function main() {
//   console.log("Tech digest bot started!");

//   // 1. Fetch data from all three sources
//   const results = await Promise.allSettled([
//     fetchTopStories(10),
//     fetchTrendingRepositories({ limit: 10, days: 7 }),
//     fetchRssArticles({ limitPerFeed: 5 }),
//   ]);

//   const [hackerNews, github, rss] = results.map((result, index) => {
//     if (result.status === "fulfilled") {
//       return result.value;
//     }

//     const sources = ["Hacker News", "GitHub", "RSS"];

//     console.error(`${sources[index]} failed:`, result.reason.message);

//     return [];
//   });

//   // 2. Combine all collected articles
//   const rawArticles = [...hackerNews, ...github, ...rss];

//   // 3. Normalize, validate, deduplicate, and filter
//   const articles = processArticles(rawArticles, 7);

//   console.log(`Collected: ${rawArticles.length}`);
//   console.log(`After processing: ${articles.length}`);

//   // 4. Find one article from The Verge
//   const articlesWithContent = await Promise.all(
//     articles.map((article) => extractArticleContent(article)),
//   );

//   console.log(
//     "Successfully extracted:",
//     articlesWithContent.filter((article) => article.content).length,
//   );
// }

// main().catch(console.error);

// require("dotenv").config();

// const client = require("./config/llm");

// async function main() {
//   const response = await client.chat.completions.create({
//     model: "openai/gpt-oss-20b",
//     messages: [
//       {
//         role: "user",
//         content: "Explain what Node.js is in one sentence.",
//       },
//     ],
//   });

//   console.log(response.choices[0].message.content);
// }

// main().catch(console.error);

// require("dotenv").config();

// const { fetchTopStories } = require("./feeds/hackerNews");
// const { fetchTrendingRepositories } = require("./feeds/github");
// const { fetchRssArticles } = require("./feeds/rss");
// const { processArticles } = require("./utils/articles");
// const { extractArticleContent } = require("./scraper/article");
// const { classifyArticle } = require("./services/classifier");

// async function main() {
//   console.log("Tech digest bot started!");

//   const [hackerNews, github, rss] = await Promise.allSettled([
//     fetchTopStories(10),
//     fetchTrendingRepositories({ limit: 10, days: 7 }),
//     fetchRssArticles({ limitPerFeed: 5 }),
//   ]);

//   const results = [hackerNews, github, rss];

//   const articlesBySource = results.map((result, index) => {
//     if (result.status === "fulfilled") {
//       return result.value;
//     }

//     const sources = ["Hacker News", "GitHub", "RSS"];
//     console.error(`${sources[index]} failed:`, result.reason.message);

//     return [];
//   });

//   const rawArticles = articlesBySource.flat();
//   const articles = processArticles(rawArticles, 7);

//   console.log(`Collected: ${rawArticles.length}`);
//   console.log(`After processing: ${articles.length}`);

//   // Extract article content
//   const articlesWithContent = await Promise.all(
//     articles.map((article) => extractArticleContent(article)),
//   );

//   console.log(
//     `Successfully extracted: ${
//       articlesWithContent.filter((article) => article.content).length
//     }`,
//   );

//   const classificationResults = await Promise.all(
//     articlesWithContent.map(async (article) => {
//       const classification = await classifyArticle(article);

//       return {
//         title: article.title,
//         ...classification,
//       };
//     }),
//   );

//   console.log("\nClassification results:");
//   console.table(
//     classificationResults.map((article) => ({
//       title: article.title,
//       score: article.score,
//       relevant: article.relevant,
//       category: article.category,
//     })),
//   );
// }

// main().catch(console.error);

require("dotenv").config();

// ==========================================
// 1. IMPORTS
// ==========================================

const { fetchTopStories } = require("./feeds/hackerNews");
const { fetchTrendingRepositories } = require("./feeds/github");
const { fetchRssArticles } = require("./feeds/rss");

const { processArticles } = require("./utils/articles");
const { extractArticleContent } = require("./scraper/article");
const { classifyArticle } = require("./services/classifier");

// ==========================================
// 2. HELPER FUNCTIONS
// ==========================================

// Wait for a specified amount of time.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Classify an article with automatic retry for rate limits.
async function classifyWithRetry(article, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await classifyArticle(article);
    } catch (error) {
      // Only retry rate-limit errors.
      if (error.status !== 429 || attempt === maxRetries) {
        throw error;
      }

      // Read Groq's token reset time.
      const resetTime = error.headers?.get("x-ratelimit-reset-tokens");

      const waitTime = resetTime ? parseFloat(resetTime) * 1000 + 1000 : 30000;

      console.log(
        `Rate limit reached. Retrying in ${Math.ceil(
          waitTime / 1000,
        )} seconds...`,
      );

      await delay(waitTime);
    }
  }
}

// ==========================================
// 3. MAIN FUNCTION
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
  // STEP 4: CLASSIFY ARTICLES
  // ----------------------------------------

  const classificationResults = [];

  console.log("\nStarting article classification...\n");

  // Process articles one at a time to control API usage.
  for (const article of articlesWithContent) {
    try {
      const classification = await classifyWithRetry(article);

      classificationResults.push({
        title: article.title,
        ...classification,
      });

      console.log(`Classified: ${article.title}`);
    } catch (error) {
      console.error(`Skipping "${article.title}":`, error.message);
    }
  }

  // ----------------------------------------
  // STEP 5: DISPLAY CLASSIFICATION RESULTS
  // ----------------------------------------

  console.log("\nClassification results:\n");

  console.table(
    classificationResults.map((article) => ({
      title: article.title,
      score: article.score,
      relevant: article.relevant,
      category: article.category,
    })),
  );

  // ----------------------------------------
  // STEP 6: CLASSIFICATION SUMMARY
  // ----------------------------------------

  const relevantArticles = classificationResults.filter(
    (article) => article.relevant,
  );

  console.log("\n========== SUMMARY ==========");
  console.log(`Articles collected: ${rawArticles.length}`);
  console.log(`Articles processed: ${articles.length}`);
  console.log(`Articles extracted: ${extractedCount}`);
  console.log(`Articles classified: ${classificationResults.length}`);
  console.log(`Relevant articles: ${relevantArticles.length}`);
  console.log(
    `Irrelevant articles: ${
      classificationResults.length - relevantArticles.length
    }`,
  );
  console.log("=============================");
}

// ==========================================
// 4. RUN APPLICATION
// ==========================================

main().catch((error) => {
  console.error("Tech digest bot failed:", error);
  process.exitCode = 1;
});
