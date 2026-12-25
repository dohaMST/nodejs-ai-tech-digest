// console.log("Tech digest bot started!");
// // const { main } = require("./feeds/hackerNews");
// const { fetchTrendingRepositories } = require("./feeds/github");
// // main();
// // console.log(getDateDaysAgo(7));
// // fetchTrendingRepositories(10, 7);

// // async function main() {
// //   const repositories = await fetchTrendingRepositories({
// //     limit: 10,
// //     days: 7,
// //   });

// //   console.log(JSON.stringify(repositories, null, 2));
// // }

// // main().catch(console.error);

// // import {  } from "./feeds/rss.js";
// const { fetchRssArticles } = require("./feeds/rss.js");

// async function main() {
//   const articles = await fetchRssArticles({
//     limitPerFeed: -1,
//   });

//   console.log(JSON.stringify(articles, null, 2));
// }

// main().catch(console.error);

const { fetchTopStories } = require("./feeds/hackerNews");
const { fetchTrendingRepositories } = require("./feeds/github");
const { fetchRssArticles } = require("./feeds/rss");
const { processArticles } = require("./utils/articles");

async function main() {
  console.log("Tech digest bot started!");

  const [hackerNews, github, rss] = await Promise.all([
    fetchTopStories(10),
    fetchTrendingRepositories({ limit: 10, days: 7 }),
    fetchRssArticles({ limitPerFeed: 5 }),
  ]);

  const rawArticles = [...hackerNews, ...github, ...rss];

  const articles = processArticles(rawArticles, 7);

  console.log(`Collected: ${rawArticles.length}`);
  console.log(`After processing: ${articles.length}`);

  console.log(JSON.stringify(articles, null, 2));
}

main().catch(console.error);
