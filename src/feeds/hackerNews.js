const API_URL = "https://hacker-news.firebaseio.com/v0";

async function getTopStories() {
  try {
    const response = await fetch(`${API_URL}/topstories.json`);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const storyIds = await response.json();

    const top10Ids = storyIds.slice(0, 10);

    // console.log(top10Ids);
    return top10Ids;
  } catch (error) {
    console.error("failed to fetch top stories", error);
    throw error;
  }
}
async function getStory(id) {
  const response = await fetch(`${API_URL}/item/${id}.json`);
  if (!response.ok) {
    throw new Error(`failed to fetch story ${id}`);
  }

  const story = await response.json();

  const { title, url, score, time } = story;
  return { title, url, score, time };
}

// async function fetchTopStories() {
//   try {
//     const storyIds = await getTopStories();
//     const stories = await Promise.all(storyIds.map((id) => getStory(id)));
//     console.log(stories);
//   } catch (error) {
//     console.error(error.message);
//   }
// }
async function fetchTopStories() {
  try {
    const storyIds = await getTopStories();

    const stories = await Promise.all(storyIds.map((id) => getStory(id)));

    return stories; // This is what was missing!
  } catch (error) {
    console.error(error.message);
    throw error;
  }
}
module.exports = { fetchTopStories };
