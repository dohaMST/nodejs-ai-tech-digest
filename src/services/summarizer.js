const SYSTEM_PROMPT = `
You are a professional technology news summarizer.

Your task is to summarize technology articles
for developers and technology enthusiasts.

RULES:

1. Write exactly three sentences.

2. Sentence 1: Explain what happened or what
   the article is mainly about.

3. Sentence 2: Explain why this development
   matters.

4. Sentence 3: Explain its potential impact
   on developers, businesses, or the technology
   industry, when supported by the source.

5. Use only information provided in the
   article title, description, and content.

6. Never invent facts, statistics, features,
   announcements, or technical details.

7. If the full article content is unavailable,
   use only the available title and description.
   Make the limitation clear in the summary.

8. If the available information is insufficient
   to explain the development, explicitly
   acknowledge that limitation instead of
   guessing.

9. Keep the language clear, concise, and
   informative.

10. Do not include headings, bullet points,
    introductions, or additional commentary.

Return only the three-sentence summary.
`;

const client = require("../config/llm");

const { MAX_CONTENT_LENGTH, MAX_RETRIES } = require("../config/summarizer");

const MODEL = "openai/gpt-oss-20b";

// Wait before retrying a failed request.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Check whether the generated summary has exactly 3 sentences.
function validateSummary(summary) {
  if (typeof summary !== "string" || !summary.trim()) {
    throw new Error("Summary is empty or invalid");
  }

  const sentences = summary
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  if (sentences.length !== 3) {
    throw new Error(`Expected 3 sentences, received ${sentences.length}`);
  }

  return summary.trim();
}

// Generate a summary for one article.
async function summarizeArticle(article) {
  if (!article || !article.title) {
    throw new Error("A valid article with a title is required");
  }

  const content = article.content?.trim() || "";
  const description = article.description?.trim() || "";

  // No usable source information.
  if (!content && !description) {
    return {
      ...article,
      summary:
        "A summary could not be generated because no article content or description was available. The available source information is insufficient to explain what happened or why it matters. The article's significance and potential impact therefore cannot be determined.",
    };
  }

  // Prefer extracted content when available.
  const sourceContent = content
    ? content.slice(0, MAX_CONTENT_LENGTH)
    : description.slice(0, MAX_CONTENT_LENGTH);

  const articleInput = {
    title: article.title,
    description: description,
    content: sourceContent,
    sourceInformation: content
      ? "Extracted article content is available."
      : "Only the article description is available. The full article was not extracted.",
  };

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model: MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT,
          },
          {
            role: "user",
            content: JSON.stringify(articleInput),
          },
        ],
      });

      const summary = response.choices[0]?.message?.content;

      return {
        ...article,
        summary: validateSummary(summary),
      };
    } catch (error) {
      console.error(
        `Summarization attempt ${attempt}/${MAX_RETRIES} failed:`,
        error.message,
      );

      if (attempt === MAX_RETRIES) {
        throw error;
      }

      const status = error.status;

      // Retry temporary server errors, rate limits,
      // and invalid summary formatting.
      const retryable =
        status === 429 ||
        status >= 500 ||
        error.message.includes("Expected 3 sentences") ||
        error.message.includes("Summary is empty");

      if (!retryable) {
        throw error;
      }

      await delay(2000 * attempt);
    }
  }
}

async function summarizeArticles(articles) {
  if (!Array.isArray(articles)) {
    throw new Error("Articles must be an array");
  }

  console.log(`\nTotal articles to summarize: ${articles.length}`);

  const summarizedArticles = [];

  // Process sequentially to reduce rate-limit pressure.
  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];

    console.log(
      `Summarizing article ${i + 1}/${articles.length}: ${article.title}`,
    );

    try {
      const summarizedArticle = await summarizeArticle(article);

      summarizedArticles.push(summarizedArticle);
    } catch (error) {
      console.error(`Failed to summarize "${article.title}":`, error.message);
    }
  }

  console.log(
    `Successfully summarized: ${summarizedArticles.length}/${articles.length}`,
  );

  return summarizedArticles;
}

module.exports = {
  SYSTEM_PROMPT,
  summarizeArticle,
  validateSummary,
  summarizeArticles,
};
