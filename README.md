# Tech Digest Bot

**An AI-powered Node.js application that aggregates technology news, filters relevant articles, and generates concise daily briefings.**

Tech Digest Bot is a backend automation project designed to reduce information overload by collecting technology news from multiple sources, analyzing articles using Large Language Models (LLMs), and delivering a curated daily digest containing the five most relevant stories.

## Features

### Multi-Source News Aggregation

- Fetch top stories from the Hacker News API.
- Discover trending repositories using the GitHub API.
- Collect technology articles from multiple RSS feeds.
- Normalize articles from different sources into a unified data structure.

### Article Processing

- Extract readable content from article webpages.
- Remove duplicate articles.
- Filter outdated and incomplete entries.
- Process articles from multiple sources concurrently.

### AI-Powered Analysis

- Evaluate article relevance using an LLM.
- Assign relevance scores and categories.
- Generate concise three-sentence summaries.
- Rank and select the five most valuable stories.

### Automated Digest Delivery

- Generate daily Markdown briefings.
- Deliver summaries through Telegram.
- Support email notifications.
- Schedule automated execution using cron jobs.

## Tech Stack

| Technology              | Purpose                             |
| ----------------------- | ----------------------------------- |
| Node.js                 | JavaScript runtime                  |
| JavaScript (ES Modules) | Application development             |
| npm                     | Package management                  |
| Fetch API               | HTTP requests                       |
| rss-parser              | RSS feed parsing                    |
| Cheerio                 | HTML parsing                        |
| Mozilla Readability     | Article content extraction          |
| JSDOM                   | DOM implementation                  |
| OpenAI API              | AI classification and summarization |
| node-cron               | Task scheduling                     |
| dotenv                  | Environment variables               |
| Node.js File System     | File operations                     |

## Architecture

The application follows a modular processing pipeline:

```text
News Sources
    |
    v
Data Collection
    |
    v
Normalization & Deduplication
    |
    v
Article Content Extraction
    |
    v
AI Relevance Classification
    |
    v
AI Summarization
    |
    v
Ranking & Selection
    |
    v
Daily Digest Generation
    |
    v
Telegram / Email Delivery
```

## Project Structure

```text
tech-digest-bot/
├── src/
│   ├── config/
│   ├── collectors/
│   ├── extractors/
│   ├── processors/
│   ├── ai/
│   ├── generators/
│   ├── delivery/
│   ├── scheduler/
│   ├── utils/
│   └── index.js
│
├── data/
├── output/
├── tests/
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- OpenAI API key (for AI-powered processing)
- Telegram Bot credentials (for Telegram delivery)

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/tech-digest-bot.git
```

Navigate into the project:

```bash
cd tech-digest-bot
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
OPENAI_API_KEY=your_openai_api_key

TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=your_telegram_chat_id
```

Never commit your `.env` file or expose API credentials publicly.

### Running the Application

Start the application in development mode:

```bash
npm run dev
```

Or run it normally:

```bash
npm start
```

## Development Roadmap

- [x] Hacker News API integration
- [x] GitHub repository data collection
- [x] RSS feed integration
- [x] Article normalization and deduplication
- [ ] Article text extraction
- [ ] AI-powered relevance classification
- [ ] AI article summarization
- [ ] Article ranking and selection
- [ ] Markdown digest generation
- [ ] Telegram bot integration
- [ ] Email delivery
- [ ] Automated scheduling
- [ ] Error handling, logging, and testing

## Learning Objectives

This project explores practical backend development concepts, including:

- Node.js and asynchronous JavaScript.
- Promises and concurrent operations.
- REST APIs and external data integration.
- RSS parsing and web content extraction.
- Data normalization and processing.
- Large Language Model integration.
- Automated task scheduling.
- Modular application architecture.

## License

This project is licensed under the MIT License.
