export type Project = {
  title: string;
  href?: string;
  /** Shown on the card, e.g. "Dec 2026". */
  date?: string;
  /** Slug of a /writing/[slug] article about this project. */
  articleSlug?: string;
  /** Pinned to the top of the list with a "Featured" badge. */
  featured?: boolean;
  githubUrl?: string;
  iconKey?: string;
  details: {
    summary: string;
    builtWith: string;
    problem: string;
    modalDetail: string;
    impact: string;
    screenshots?: string[];
    /** Popup gallery. Falls back to `screenshots` when absent. */
    media?: ProjectMedia[];
  };
};

export type ProjectMedia =
  | { type: "image"; src: string; alt: string; width?: number; height?: number }
  | { type: "video"; src: string; poster: string; alt: string };

/** Gallery items for the popup: `media` if set, else the screenshots as images. */
export function projectMedia(project: Project): ProjectMedia[] {
  return (
    project.details.media ??
    (project.details.screenshots ?? []).map((src, i) => ({
      type: "image" as const,
      src,
      alt: `${project.title} screenshot ${i + 1}`,
    }))
  );
}

const allProjects: Project[] = [
  {
    title: "Cape Cod Traffic",
    href: "https://cape-cod-traffic.com/",
    date: "Summer 2026",
    articleSlug: "scaling-cape-cod-traffic",
    iconKey: "map",
    details: {
      summary:
        "A live Cape Cod travel app combining bridge drive times, beach discovery, and trip planning. Summer usage shaped the work on data freshness, collection costs, and reliable recommendations.",
      builtWith:
        "Next.js, React, TypeScript, Tailwind CSS, Supabase, Google Routes API, NOAA, PostHog, Vercel",
      problem:
        "Cape Cod visitors have to decide when to leave, where to go, and what to do around bridge traffic that swings by the hour. That information is scattered across traffic apps, beach sites, and local knowledge.",
      modalDetail:
        "Brings Sagamore and Bourne bridge drive times, typical traffic patterns, beach discovery, and trip planning into one website. Built the traffic dashboard, beach catalog, conversational planner, and scheduled data collection with spending controls. The site labels current measurements, historical patterns, and fallback readings, and credits Google Routes for drive-time readings.",
      impact:
        "PostHog charts show summer usage peaking at roughly 1,000 daily and 1,800 weekly active users (approximate chart readings). Next: measure returning visitors and how often the planner helps complete a trip plan.",
      screenshots: ["/screenshots/cape-cod-home-preview.webp"],
      media: [
        {type: "image", src: "/screenshots/cape-cod-home-preview.webp", alt: "Cape Cod Traffic dashboard with bridge drive times and a Thursday-to-Saturday traffic heatmap.", width: 1272, height: 976},
        {type: "image", src: "/writing-assets/cape-cod-landing.webp", alt: "Cape Cod Traffic landing page showing route selection, last measured bridge drive times, and an hourly traffic heatmap.", width: 1704, height: 1296},
        {type: "image", src: "/writing-assets/cape-cod-beach-directory.webp", alt: "Cape Cod beach directory with natural-language search, preference filters, list and map views, and photo cards for individual beaches.", width: 1644, height: 1192},
        {type: "image", src: "/screenshots/cape-cod-route-map.png", alt: "Route map from Boston South Station to Hyannis with Sagamore, Bourne and Hyannis drive-time options, a current drive-time card reading about 1 hour 28 minutes, and the beach directory below.", width: 1718, height: 1310},
        {type: "image", src: "/writing-assets/cape-cod-posthog-usage.png", alt: "PostHog daily and weekly active user charts from July through November 2026, with summer peaks and lower fall usage.", width: 2400, height: 908},
      ],
    },
  },
  {
    title: "Celtics Resale Tracker",
    date: "Dec 2026",
    articleSlug: "celtics-resale-tracker",
    iconKey: "chart",
    details: {
      summary:
        "A bot that snapshots every Celtics resale listing on a schedule that gets denser toward tip-off, then compares snapshots listing by listing. It tests the Boston rule of thumb that you should always wait until game day to buy.",
      builtWith:
        "Shell, Python, Gametime API, DuckDB, Parquet",
      problem:
        "Boston fans swear you should wait until game day to buy resale tickets. Nobody had the data to check: prices change by the minute and marketplaces don't keep history.",
      modalDetail:
        "A shell script pulls every listing for a game from the JSON API behind Gametime's mobile app, once a day before the game and about seven times on game day, down to ten minutes before tip. Each snapshot is appended to DuckDB and a Parquet file, seats are grouped into classes, and listings are matched across snapshots by the marketplace's own IDs to find new, sold, and repriced listings.",
      impact:
        "For the Hornets on December 2, the cheapest seat fell from $55 three days out to $22 one minute before tip, and 79% of tickets were gone. For a Sixers preseason game, the cheapest balcony seat roughly doubled in the last three hours as listings fell from 188 to 6. Waiting is only half right.",
      screenshots: ["/screenshots/celtics-resale-hornets-line.jpg"],
      media: [
        {type: "image", src: "/writing-assets/celtics-resale-hornets-line.jpg", alt: "Line chart of the 10th-cheapest Celtics vs Hornets resale seat from Sunday to tip-off on Wednesday, December 2. It falls from $57 to $42 by game-day morning and to $29 one minute before tip, with a steep drop in the last minutes. A grey line for the cheapest listing ends at $22.", width: 1920, height: 1080},
        {type: "video", src: "/writing-assets/celtics-resale-film.mp4", poster: "/writing-assets/celtics-resale-film-poster.jpg", alt: "A 32-second film drawing the price of the 10th-cheapest Celtics vs Hornets seat, snapshot by snapshot, from Sunday to one minute before tip"},
        {type: "image", src: "/writing-assets/celtics-resale-hornets-wizards.jpg", alt: "Four panels comparing the Hornets and Wizards games on a log time axis from three days to one minute before tip. The cheapest balcony price falls from $55 to $22 for the Hornets and from $45 to $32 for the Wizards. Loge sideline floors end at $60 and $58. Balcony listings left fall to 58% of the game-day morning count for both games.", width: 1820, height: 1148},
      ],
    },
  },
  {
    title: "Hybrid Reranking Search",
    githubUrl: "https://github.com/bme3412/dynamic-context-assembler/tree/main/02-hybrid-rerank-search",
    date: "Dec 2026",
    articleSlug: "hybrid-rerank-search",
    iconKey: "search",
    details: {
      summary:
        "A retrieval engine that runs BM25, dense pgvector search, rank fusion, and a cross-encoder reranker as separate stages, and shows what each one found and what it cost. An ablation over two labelled benchmarks measures which stages earn their place.",
      builtWith:
        "Python, FastAPI, Postgres + pgvector, BM25, bge-small, MiniLM cross-encoder, Next.js, BEIR",
      problem:
        "Hybrid search and reranking are standard advice for retrieval, but each stage adds latency and complexity. Few teams measure whether each stage actually helps on their own data.",
      modalDetail:
        "BM25 and a bge-small embedding search over pgvector each return 100 candidates. Reciprocal rank fusion (k=60) merges the lists, and a MiniLM cross-encoder rereads the top 10, 25, or 50. Every search returns a trace of each stage's ranked list and timing. A FastAPI service and Next.js page show where each result ranked at every stage, and an evaluation harness runs the pipeline over BEIR's FiQA and SciFact with nDCG@10, MRR@10, recall, and latency.",
      impact:
        "On FiQA, dense search alone scored 0.369 nDCG@10 and fusing in BM25 lowered it to 0.331. On SciFact, fusion won at 0.720. The reranker never beat the best configuration without it, at 30 to 50 times the latency. The harness agrees with published BEIR baselines.",
      screenshots: ["/screenshots/hybrid-search-results.jpg"],
      media: [
        {type: "image", src: "/writing-assets/hybrid-search-results.jpg", alt: "The search page for “Why diversify stocks/investments?” with the hybrid pipeline and a top-50 rerank selected. The result header reads nDCG@10 0.503, 2 of 4 labelled answers in the top 10, first relevant result at #1, 4.41 seconds. The first result is labelled relevant and tagged BM25 –, Dense #13, RRF #40, up 39 after rerank.", width: 1600, height: 900},
        {type: "video", src: "/writing-assets/hybrid-rerank-film.mp4", poster: "/writing-assets/hybrid-rerank-film-poster.jpg", alt: "A 60-second film following one FiQA question through BM25, dense search, rank fusion, and the cross-encoder, showing where each of the four correct answers ranked at every stage"},
        {type: "image", src: "/writing-assets/hybrid-search-benchmark.jpg", alt: "Bar chart of nDCG@10 on FiQA for eight configurations, with a dashed line at BM25’s 0.232. Dense (pgvector HNSW) is highlighted as best at 0.369. Postgres FTS scores 0.019, hybrid RRF 0.331, BM25 then rerank 0.315, dense then rerank 0.355, and hybrid then rerank 0.344. Reranked rows take 2.43 to 2.62 seconds against 61 to 83 milliseconds without.", width: 1600, height: 562},
      ],
    },
  },
  {
    title: "Mobile Ambio",
    date: "Nov 2026",
    articleSlug: "ambio-ai-language-partner",
    iconKey: "globe",
    details: {
      summary:
        "An iPhone app for practicing conversations out loud in five languages. Pick a situation, like feeding a friend at a busy taquería, and talk it through live with an AI partner that answers in its own voice.",
      builtWith: "Expo, React Native, TypeScript, Supabase, OpenAI Realtime, ElevenLabs, Vercel",
      problem:
        "Exercises teach you to recognize words, but speaking means understanding someone at full speed and answering before the moment passes. That's hard to practice without a patient partner.",
      modalDetail:
        "Pick a language (Mexican Spanish, French, Italian, German, or Japanese), a level from beginner to advanced, and a few interests, and Ambio suggests situations with a brief and a goal. Calls stream through a Node gateway on Vercel: OpenAI's Realtime API listens and replies, ElevenLabs voices French, and Supabase stores accounts, transcripts, and recordings behind row-level security. You can interrupt mid-sentence, replay a line, slow it down, or see it in English.",
      impact:
        "Automated checks against the staging server pass with real French speech: recognition and replies, exact replay, interruptions, and account isolation. It runs as an internal iPhone development build. Audio on a physical phone, accessibility, and purchases are still untested, and nobody else has used it yet.",
      screenshots: ["/screenshots/mobile-ambio-call.jpg"],
      media: [
        { type: "image", src: "/screenshots/mobile-ambio-call.jpg", alt: "A live call in Spanish: Ambio says the al pastor ran out and asks how much time you have, with Replay, English, Hint and mic controls.", width: 398, height: 852 },
        { type: "image", src: "/writing-assets/mobile-ambio-first-conversation.jpg", alt: "Four screens: choosing topics, suggested conversations, the brief for feeding a friend at a taqueria, and a live call.", width: 1660, height: 864 },
        { type: "image", src: "/writing-assets/mobile-ambio-onboarding.jpg", alt: "Setup screens: welcome, picking a language, choosing a level, and picking a style.", width: 1660, height: 864 },
        { type: "image", src: "/writing-assets/mobile-ambio-styles.jpg", alt: "The home screen in five visual styles.", width: 2070, height: 864 },
      ],
    },
  },
  {
    title: "March Madness ML Bracket",
    href: "https://bme-march-madness-2026.vercel.app/",
    githubUrl: "https://github.com/bme3412/march-madness-2026",
    date: "Mar 2026",
    articleSlug: "how-our-march-madness-model-works",
    iconKey: "chart",
    details: {
      summary:
        "A pre-tournament forecast evaluated against 63 actual games. The ensemble predicted 47 winners, matched a simpler model on accuracy, and exposed defects in the simulation and explanation layer.",
      builtWith:
        "Next.js, Python, scikit-learn, XGBoost, LightGBM, pandas, NumPy, Kaggle API",
      problem:
        "Most brackets rest on gut feel and surface-level stats. The goal was a real probabilistic forecast, then an honest check of the archived predictions after the games were played.",
      modalDetail:
        "Historical basketball features feed logistic regression, XGBoost, and LightGBM. A matchup probability matrix drives 10,000 tournament simulations and an interactive bracket. The postmortem separates game forecasts from the original bracket picks, and documents an incorrect semifinal mapping, illustrative frontend feature values, and inconsistencies between stored artifacts.",
      impact:
        "The archived forecasts selected 47 of 63 actual-game winners (74.6%), with a Brier score of 0.1701. The original bracket got 45 of 63 winning slots right and missed the champion. Next: walk-forward validation and one versioned prediction record behind the interface.",
      screenshots: ["/screenshots/march-madness-2026.png"],
      media: [
        {type: "image", src: "/screenshots/march-madness-2026.png", alt: "March Madness ML Bracket app screenshot"},
        {type: "image", src: "/writing-assets/march-madness-bracket.png", alt: "The March Madness 2026 prediction app: a four-region tournament bracket with Arizona selected as champion, teal advancing teams, and purple upset picks.", width: 1440, height: 1000},
      ],
    },
  },
  {
    title: "Traverse",
    href: "https://bme-traverse.vercel.app",
    githubUrl: "https://github.com/bme3412/traverse",
    date: "Feb 2026",
    articleSlug: "claude-code-opus-4-6-hackathon",
    iconKey: "shield",
    details: {
      summary:
        "A visa-document review prototype that researches requirements, extracts document facts, and proposes fixes for missing or contradictory information. Built at the Anthropic Claude Code hackathon; demonstrations use synthetic applicant profiles.",
      builtWith:
        "Next.js, TypeScript, Claude Opus 4.6, Anthropic, Vercel",
      problem:
        "Visa applicants submit document sets where missing information or contradictions between documents, often in different languages, can cause preventable refusals.",
      modalDetail:
        "Research, Document Intelligence, and Advisory agents coordinate through a TypeScript orchestrator, and results stream to the interface. Cached requirements are the default; live search is configurable.",
      impact:
        "The repository documents a three-agent prototype using synthetic profiles. It does not yet establish validated coverage by corridor or language, or measured error-detection accuracy. Next: evaluate a defined corridor and document set, recording missed issues and false alarms.",
      screenshots: ["/screenshots/traverse.png"],
      media: [
        {type: "image", src: "/screenshots/traverse.png", alt: "Traverse app screenshot"},
        {type: "image", src: "/writing-assets/traverse-architecture.webp", alt: "Flowchart: the TypeScript orchestrator runs research and document extraction in parallel, combines their outputs for cross-document analysis, and passes findings to the Advisory Agent.", width: 1024, height: 1536},
      ],
    },
  },
  {
    title: "30 Days of Agentic AI",
    href: "https://gen-ai-30-days.vercel.app/",
    date: "Mar 2026",
    githubUrl: "https://github.com/bme3412/30-days-agentic-ai",
    iconKey: "brain",
    details: {
      summary:
        "A 30-day learning challenge covering AI agent engineering from design patterns to production deployment. Building a verifiable portfolio of agentic AI skills, one day at a time.",
      builtWith: "Next.js, TypeScript, Tailwind CSS, Vercel",
      problem:
        "Learning AI agent engineering is fragmented across tutorials, papers, and documentation. There's no structured curriculum that builds progressively from fundamentals to production-ready agent systems.",
      modalDetail:
        "Designed a 30-day structured curriculum that progresses through core agentic AI concepts: design patterns, tool use, memory systems, multi-agent coordination, and production deployment. Each day includes hands-on implementation with progress tracking. The roadmap, daily log, and stats features provide accountability and visibility into learning progress.",
      impact:
        "Transforms scattered AI agent resources into a systematic 30-day learning path with daily accountability checkpoints and a portfolio of implemented patterns.",
      screenshots: ["/screenshots/30-days-agentic-ai.jpg"],
    },
  },
  {
    title: "Equity Research Agent",
    featured: true,
    articleSlug: "equity-research-agent",
    date: "Feb 2026",
    githubUrl: "https://github.com/bme3412/equity-research-agent",
    details: {
      summary:
        "A pipeline that keeps coverage on a company across earnings calls and writes an initiation report and Excel model, with plain code checking the numbers the model produces.",
      builtWith:
        "Python, FastAPI, React, TypeScript, Claude, Gemini, SEC XBRL, openpyxl",
      problem:
        "Covering a company means carrying last quarter into this one: revised guidance, a metric that quietly stopped being reported, a change in tone. Language models can summarize one call, but they don't keep that history, and they state guesses as facts.",
      modalDetail:
        "Four focused LLM calls pull guidance, numbers, sentiment, and risks from each transcript in parallel. Each quarter gets an assessment, and after five quarters a rolling thesis takes over. Before the report is written, the company is classified by business model, which sets the KPIs and red flags to check. Plain code then compares management's growth figures with SEC XBRL data and reconciles margins. Numbers are tagged Reported, MgmtStated, Derived, or Assumption, and Python builds a three-statement Excel model with bull, base, and bear cases.",
      impact:
        "Initiation reports for AAPL, BKNG, GOOGL, NFLX, NVDA, and ON (about 2,500 to 6,300 words each), plus 20+ unit tests. I haven't measured report quality yet. Red flags currently force a Hold rating, which treats a failed check as a neutral view; separating the two is the next fix.",
      screenshots: ["/screenshots/equity-research-agent-memo.png"],
      media: [
        { type: "image", src: "/screenshots/equity-research-agent-memo.png", alt: "Illustration of the research flow: an earnings transcript, IR deck, SEC filing and market data feed a memo (thesis, KPIs, valuation, price target, linked evidence) that becomes an initiation report. Placeholder company and figures.", width: 394, height: 344 },
        { type: "image", src: "/screenshots/equity-research-agent.png", alt: "Equity Research Agent app: the coverage list with price targets and bull, base and bear cases per company.", width: 2822, height: 1198 },
      ],
    },
  },
  {
    title: "Clarity 3.1",
    featured: true,
    articleSlug: "clarity-financial-intelligence-rag",
    href: "https://bme-clarity-3.vercel.app",
    date: "Nov 2025",
    githubUrl: "https://github.com/bme3412/clarity-3.1",
    iconKey: "database",
    details: {
      summary:
        "Ask questions about earnings calls from ten big tech companies. Exact figures come from structured data, everything else from transcript search, and Claude picks which to use. Response time fell from 19.5s to 8.8s in my evaluation runs.",
      builtWith: "Next.js, TypeScript, JavaScript, Claude (tool use), Voyage AI, Pinecone, Langfuse",
      problem:
        "Transcript search is bad at exact numbers, and a financial database can't tell you what management said about strategy. Most earnings questions need both, and the answer has to admit when the evidence isn't there.",
      modalDetail:
        "Claude has five tools: single- and multi-quarter metric lookups, a growth calculator, transcript search, and a data listing. It runs up to four rounds of tool calls per question, in parallel, and is told to say \"Not found in provided sources\" when it can't support an answer. Transcript search combines Voyage embeddings with a keyword-style sparse vector in Pinecone over about 240 calls, and answers stream with the sources they used.",
      impact:
        "Across my evaluation runs, average response time fell from 19.5s to 8.8s, and LLM-judged faithfulness rose from 77% to 85 to 90%. The question set was small (15 to 21 questions), and on questions with real answers accuracy stayed around 63 to 65%. In a separate 10-question test, plain dense search beat hybrid 5 to 2, so I don't claim hybrid is better.",
      screenshots: ["/screenshots/clarity-3-1-card.png"],
      media: [
        { type: "image", src: "/screenshots/clarity-3-1-wide.png", alt: "Clarity 3.1 home screen: Big Tech Earnings Intelligence, ten company tickers, a question box, and example questions.", width: 1540, height: 1100 },
      ],
    },
  },
  {
    title: "AI Discounted Cash Flow Model",
    href: "https://llm-dcf.vercel.app/",
    date: "Nov 2025",
    githubUrl: "https://github.com/bme3412/LLM-DCF",
    iconKey: "chart",
    details: {
      summary:
        "Interactive DCF valuation model with adjustable segment growth drivers and AI-powered investment analysis. Instantly stress-test growth assumptions and see fair value updates.",
      builtWith: "TypeScript, Tailwind CSS, LLM",
      problem:
        "Traditional DCF models live in static spreadsheets. Changing an assumption requires manual recalculation, and there's no integrated layer to explain *why* a growth rate is reasonable or what the market is pricing in.",
      modalDetail:
        "Built a real-time DCF engine in TypeScript that recalculates enterprise value and fair value as users adjust segment-level growth drivers via sliders. An LLM integration generates a contextual investment summary explaining the valuation, key sensitivities, and how the implied assumptions compare to consensus — bridging fundamental analysis with scenario modeling.",
      impact:
        "Scenario analysis that takes hours in Excel happens in seconds. The AI summary layer means even non-quant users can interpret what the model is saying about a stock's risk/reward.",
      screenshots: ["/screenshots/dcf-preview.png"],
    },
  },
  {
    title: "Big Tech Co-Pilot",
    href: "https://bme-investment-copilot-vectorDB.vercel.app",
    date: "Dec 2024",
    githubUrl: "https://github.com/bme3412/next-copilot/tree/main",
    iconKey: "bot",
    details: {
      summary:
        "Write powerful queries about Mega Cap Tech companies using Retrieval Augmented Generation (RAG) and LLM API. Analyzed and structured 240 earnings calls, generated embeddings and stored in Pinecone vector database.",
      builtWith: "Next.js, Voyage AI, Pinecone, AWS S3",
      problem:
        "Earnings call transcripts are dense, time-consuming documents. Analysts need answers to specific questions — about a company, a time period, or a macro trend — but manually reading 240 calls across 10 companies is impossible.",
      modalDetail:
        "Built a full-stack RAG pipeline: ingested 240 earnings calls and quarterly reports (1.4M tokens of text), generated 1.6M tokens of embeddings via Voyage AI, and stored them in Pinecone. A Next.js frontend lets users ask natural language questions; the system retrieves the most relevant transcript chunks and feeds them to an LLM to synthesize a grounded answer. Covers AAPL, AMD, AMZN, AVGO, CRM, GOOGL, META, MSFT, NVDA, ORCL.",
      impact:
        "Turns a multi-hour manual research task into a sub-30-second query. Users can cross-reference multiple companies and time periods in a single question — something impossible with traditional search.",
      screenshots: ["/screenshots/investment-copilot-preview.png"],
    },
  },
  {
    title: "Tariff Tracker",
    href: "https://bme-q1-tariff-tracker.vercel.app",
    date: "Jul 2025",
    githubUrl: "https://github.com/bme3412/bme-q1-tariff-tracker",
    iconKey: "ship",
    details: {
      summary:
        "Helps investors spot tariff risks with structured output report generation of 150 earnings calls focusing on tariff impacts, supply chain shifts, and guidance changes during Q1 2025 earnings season.",
      builtWith: "Cursor, LLM, Next.js, Tailwind CSS",
      problem:
        "During Q1 2025, tariffs became the dominant risk for global supply chains. Investors needed to rapidly assess which companies had exposure — but this required reading 150+ earnings transcripts across dozens of sectors.",
      modalDetail:
        "Systematically processed 150 earnings calls through an LLM pipeline that extracted tariff mentions, supply chain commentary, and guidance changes into structured JSON. Built a Next.js interface organized by sector and geography, with hybrid keyword + semantic search so analysts can filter to exactly the companies and geographies relevant to their thesis.",
      impact:
        "Condenses a week of earnings-season reading into an on-demand dashboard. Sector and geographic organization lets a portfolio manager screen for tariff risk in minutes rather than days.",
      screenshots: ["/screenshots/tariff-tracker-preview.png"],
    },
  },
  {
    title: "Software Deep Dive",
    href: "https://q2-software.vercel.app",
    date: "Sep 2025",
    githubUrl: "https://github.com/bme3412/q2-software",
    iconKey: "code",
    details: {
      summary:
        "Software stocks were crushed in Q2 2025. This interactive deep dive enables analysts to ask detailed questions to surface key insights on macro-trends like AI adoption or subscription growth.",
      builtWith: "TypeScript, Pinecone vectorDB, LLM API",
      problem:
        "Q2 2025 was a pivotal quarter for software stocks — AI adoption narratives collided with slowing consumption growth. Analysts needed a way to quickly surface how 100+ companies were discussing these themes without reading every transcript.",
      modalDetail:
        "Ingested and embedded 100+ software earnings calls into Pinecone. Built a Next.js interface that accepts natural language questions and returns LLM-synthesized answers grounded in the actual transcript text — with citations so users can verify context. Semantic search surfaces the most relevant company commentary regardless of exact wording.",
      impact:
        "Enables theme-based research across an entire sector in one query. Ask 'which companies mentioned slowing seat expansion?' and get a synthesized answer across 100 calls in seconds.",
      screenshots: ["/screenshots/software-deepdive.png"],
    },
  },
  {
    title: "Generative AI/LLM Crash Course",
    href: "https://bme-llm-crashcourse.vercel.app/",
    date: "Nov 2025",
    githubUrl: "https://github.com/bme3412/bme-LLM-crashcourse",
    iconKey: "brain",
    details: {
      summary:
        "Self-paced curriculum covering LLM fundamentals to production deployment. 10 modules with AI-generated quizzes.",
      builtWith: "Next.js/React, LLM, Vercel",
      problem:
        "Most GenAI learning resources are scattered — blog posts, YouTube videos, academic papers — with no structured progression from beginner to production-ready practitioner.",
      modalDetail:
        "Designed a 10-module curriculum progressing from LLM architecture fundamentals through prompt engineering, RAG, fine-tuning, agents, and production deployment. Each module includes readings, code examples, and AI-generated quizzes that adapt to the learner's responses. Integrated study tracking shows completion progress across the full curriculum.",
      impact:
        "Turns scattered AI resources into a systematic path to mastery. The quiz generation system means assessment is always fresh — no memorizing fixed answer sets.",
      screenshots: ["/screenshots/crashcourse-preview.png"],
    },
  },
  {
    title: "LLM Resume",
    href: "https://bme-llm-resume.vercel.app",
    date: "Sep 2025",
    githubUrl: "https://github.com/bme3412/RAG-resume/tree/main",
    iconKey: "file-text",
    details: {
      summary:
        "Ask anything about me. Don't just read my resume — chat with it. Learn about my background, career goals, and what makes me tick.",
      builtWith: "TypeScript, Pinecone vectorDB, LLM",
      problem:
        "A PDF resume is a passive document. It answers the questions the candidate anticipated — not the questions a recruiter or hiring manager actually has.",
      modalDetail:
        "Converted my full professional background, resume, and career narrative into embeddings stored in Pinecone. Built a chat interface that uses RAG to answer any question about my background with grounded, specific responses — rather than generic LLM hallucinations. The system retrieves the most relevant sections of my experience before generating an answer.",
      impact:
        "A recruiter can ask 'How does your finance background apply to AI engineering?' and get a specific, sourced answer in seconds — rather than skimming a PDF hoping to find the connection.",
      screenshots: ["/screenshots/llm-resume-preview.png"],
    },
  },
  {
    title: "Passport & Ponder",
    href: "https://bme-travel-photos.vercel.app/",
    date: "Nov 2024",
    githubUrl: "https://github.com/bme3412/travel-photos/tree/main",
    iconKey: "globe",
    details: {
      summary:
        "Global travel photo repository, organized by location and trip. All photos are stored in AWS S3 and displayed on a Mapbox map. Includes 1,250 photos from 54 countries and 6 continents.",
      builtWith: "Next.js, AWS S3 & CloudFront, Mapbox",
      problem:
        "Travel photos live fragmented across phones, hard drives, and cloud services — organized chronologically but not geographically. There's no way to visualize where you've been or browse photos by place.",
      modalDetail:
        "Built a photo archive that stores 1,250 images on AWS S3 with CloudFront CDN delivery. Each photo is geo-tagged and plotted on an interactive Mapbox map, so the collection becomes a visual journey. Photos are organized by country and trip — browsable both as a gallery and spatially on the map.",
      impact:
        "54 countries across 6 continents, all browseable on a single map. Demonstrates full-stack AWS + geospatial integration: S3 storage, CloudFront caching, and Mapbox rendering.",
      screenshots: ["/screenshots/passport-ponder-preview.png"],
    },
  },
  {
    title: "EuroTrip Planner",
    href: "https://eurotrip-planner.vercel.app",
    date: "Mar 2025",
    githubUrl: "https://github.com/bme3412/eurotrip-planner/tree/main",
    iconKey: "map",
    details: {
      summary:
        "Intensive city-by-city trip planner for Europe. Enter trip dates and find the best cities to visit and optimal activities for each day. Includes detailed city guides with over 220 cities.",
      builtWith: "Next.js/React, Tailwind CSS, Mapbox, LLM",
      problem:
        "'10 days in Europe' travel content is generic and ignores seasons, travel times between cities, and individual interests. Planning a real trip requires synthesizing information from dozens of sources.",
      modalDetail:
        "Built a trip planner that combines structured data for 220+ European cities (seasonal highlights, travel times, crowd levels) with an AI planning layer. Users input their dates and the system suggests an optimized city itinerary accounting for geography, season, and day-by-day pacing. Each city has a detailed guide with curated activities. Mapbox renders the route visually.",
      impact:
        "Transforms the chaotic 'open 30 tabs' trip planning process into a single structured tool. The seasonal awareness means recommendations are actually appropriate for when you're traveling — not just generic top-10 lists.",
      screenshots: ["/screenshots/eurotrip-planner-preview.png"],
    },
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SEASONS: Record<string, number> = { Spring: 3, Summer: 6, Fall: 9, Winter: 0 };

/** "Dec 2026" -> 202611, "Summer 2026" -> 202606; undated projects sort last. */
function dateKey(date?: string) {
  const [label, year] = (date ?? "").split(" ");
  const month = MONTHS.indexOf(label) >= 0 ? MONTHS.indexOf(label) : SEASONS[label];
  return year && month !== undefined ? Number(year) * 100 + month : -1;
}

/** Featured projects first, then newest first. */
export const projects: Project[] = [...allProjects].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured) || dateKey(b.date) - dateKey(a.date)
);
