// Articles are synced from bme-ai-portfolio: run `node scripts/sync-writing.mjs`.
import data from "./writing.json";

export type ArticleImage = {
  src: string;
  alt: string;
  caption: string;
  width?: number;
  height?: number;
  enlargeLabel?: string;
  link?: { label: string; url: string };
};

export type SectionBody = string | { html: string; imageDisclosure?: string };
export type ArticleSection = [string, SectionBody, ArticleImage[]?];

export type Article = {
  slug: string;
  title: string;
  category: string;
  date: string;
  eventDate?: string;
  status: string;
  summary: string;
  project?: string | null;
  layout?: "report";
  actions?: { label: string; url: string }[];
  image?: ArticleImage;
  sections: ArticleSection[];
  metrics?: { label: string; value: string; detail: string }[];
  scorecardLabel?: string;
  scorecardNote?: string;
  flow?: string[];
  tocLabels?: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  sourceNote?: string;
  writeupDate?: string;
  writeupDateLabel?: string;
  footerNote?: string;
  updatedDate?: string;
  updatedDateLabel?: string;
};

export type ArticleProject = {
  slug: string;
  name: string;
  status: string;
  url?: string;
  urlLabel?: string;
  repository?: string;
  audience?: string;
  contribution?: string;
  evidence?: string;
  nextEvidence?: string;
};

export const articles = data.articles as unknown as Article[];
export const articleProjects = data.projects as unknown as Record<string, ArticleProject>;

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);

/** The date shown in lists: writeup date, else event date, else status. */
export function listDate(article: Article) {
  if (article.status === "Coming soon") return "Coming soon";
  return article.writeupDateLabel || article.date || article.status;
}
