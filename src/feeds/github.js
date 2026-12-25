const BASE_URL = "https://api.github.com";
const SEARCH_URL = `${BASE_URL}/search/repositories`;

// calculate the date

function getDateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);

  //   console.log(date);
  return date.toISOString().split("T")[0];
}

// search github repositories

async function searchRepositories(limit, days) {
  const date = getDateDaysAgo(days);
  const query = `created:>${date} stars:>10`;
  const params = new URLSearchParams({
    q: query,
    sort: "stars",
    order: "desc",
    per_page: String(limit),
  });
  const response = await fetch(`${SEARCH_URL}?${params}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "tech-digest-bot",
    },
  });
  // if (!response.ok) {
  //   throw new Error(`Github api error: ${response.status}`);
  // }
  if (!response.ok) {
    const errorData = await response.json();

    console.error("GitHub API error:", {
      status: response.status,
      message: errorData.message,
      documentation: errorData.documentation_url,
      remaining: response.headers.get("x-ratelimit-remaining"),
      resource: response.headers.get("x-ratelimit-resource"),
      retryAfter: response.headers.get("retry-after"),
    });

    throw new Error(
      `GitHub API error: ${response.status} - ${errorData.message}`,
    );
  }
  const data = await response.json();
  //   console.log(data.items);
  return data.items;
}
function normalizeRepository(repo) {
  return {
    title: repo.full_name,
    url: repo.html_url,
    source: "github",
    description: repo.description,
    stars: repo.stargazers_count,
    language: repo.language,
    createdAt: repo.created_at,
  };
}

// main function
async function fetchTrendingRepositories({ limit = 10, days = 7 } = {}) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Limit must be between 1 and 100");
  }

  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Days must be a positive integer");
  }

  try {
    const repositories = await searchRepositories(limit, days);

    return repositories.map(normalizeRepository);
  } catch (error) {
    console.error("GitHub aggregation failed:", error.message);

    throw error;
  }
}

module.exports = {
  fetchTrendingRepositories,
};
