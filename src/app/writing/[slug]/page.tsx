import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  articles,
  articleProjects,
  getArticle,
  type Article,
  type ArticleImage,
  type ArticleProject,
  type SectionBody,
} from "@/data/writing";
import "../article.css";

// The article bodies are trusted HTML authored in bme-ai-portfolio and synced in.
const html = (body: SectionBody) =>
  typeof body === "string" ? `<p>${escapeHtml(body)}</p>` : body.html;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return { title: `${article.title} - Brendan Erhard`, description: article.summary };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const project = article.project ? articleProjects[article.project] : undefined;

  return (
    <div className="article-shell">
      {article.layout === "report" ? (
        <ReportArticle article={article} project={project} />
      ) : (
        <PlainArticle article={article} />
      )}
    </div>
  );
}

function BackLink({ children }: { children: string }) {
  return (
    <Link className="text-link" href="/#writing">
      {children}
    </Link>
  );
}

function Figure({ image, hero = false }: { image: ArticleImage; hero?: boolean }) {
  const portrait = image.width && image.height && image.width < image.height;
  return (
    <figure
      className={`article-figure ${hero ? "report-hero" : "report-inline-figure"}${portrait ? " report-portrait" : ""}`}
    >
      <a
        href={image.src}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={image.enlargeLabel || `Enlarge image: ${image.alt}`}
      >
        {/* Plain img: these are pre-sized assets with known dimensions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          {...(hero ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        />
      </a>
      <figcaption>
        <span>{image.caption}</span>
        {image.link && (
          <a href={image.link.url} target="_blank" rel="noopener noreferrer">
            {image.link.label} <span aria-hidden="true">↗</span>
          </a>
        )}
      </figcaption>
    </figure>
  );
}

function readMinutes(article: Article) {
  const words = article.sections
    .map(([, body]) => (typeof body === "string" ? body : body.html))
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function ReportArticle({ article, project }: { article: Article; project?: ArticleProject }) {
  const sectionId = (i: number) => `report-section-${i + 1}`;
  const actions =
    article.actions ??
    [
      project?.url && { label: project.urlLabel || "Visit live site", url: project.url },
      project?.repository && { label: "Inspect the source", url: project.repository },
    ].filter((a): a is { label: string; url: string } => Boolean(a));

  const date = article.eventDate ? (
    <time dateTime={article.eventDate}>{article.date}</time>
  ) : article.date ? (
    <span>{article.date}</span>
  ) : (
    <time dateTime={article.writeupDate}>{article.writeupDateLabel}</time>
  );

  const facts: [string, string | undefined][] = project
    ? [
        ["Who it serves", project.audience],
        ["What I built", project.contribution],
        ["Evidence to date", project.evidence],
        ["Next to validate", project.nextEvidence],
      ]
    : [];

  return (
    <article className="article-page article-report">
      <BackLink>← All writing</BackLink>
      <header className="report-header">
        <div className="report-meta">
          <span>{article.category}</span>
          {date}
          <span>{readMinutes(article)} min read</span>
        </div>
        <h1>{article.title}</h1>
        <p className="report-deck">{article.summary}</p>
        {actions.length > 0 && (
          <div className="report-actions">
            {actions.map(({ label, url }, i) => (
              <a
                key={url}
                className={i === 0 ? "report-primary-link" : "report-secondary-link"}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        )}
      </header>

      {project && (
        <section className="project-snapshot" aria-label="Project at a glance">
          <div className="snapshot-heading">
            <h2>Project at a glance</h2>
            <span className={`project-status${project.status === "Live website" ? " live" : ""}`}>
              {project.status}
            </span>
          </div>
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {article.metrics?.length ? (
        <section
          className={`report-scorecard${article.metrics.length === 4 ? " report-scorecard-4" : ""}`}
          aria-label={article.scorecardLabel || "At a glance"}
        >
          <dl>
            {article.metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
                <dd className="report-metric-detail">{m.detail}</dd>
              </div>
            ))}
          </dl>
          {article.scorecardNote && <p className="report-scorecard-note">{article.scorecardNote}</p>}
        </section>
      ) : null}

      {article.image && <Figure image={article.image} hero />}

      <div className="report-reading-layout">
        <aside className="report-sidebar">
          <nav className="report-toc" aria-label="Article contents">
            <p>In this story</p>
            <ol>
              {article.sections.map(([heading], i) => (
                <li key={heading}>
                  <a href={`#${sectionId(i)}`}>
                    <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {article.tocLabels?.[i] || heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <div className="prose report-body">
          {article.sections.map(([heading, body, images = []], i) => {
            const figures = images.map((image) => <Figure key={image.src} image={image} />);
            const disclosure = typeof body !== "string" && body.imageDisclosure;
            return (
              <section key={heading} className="report-section" aria-labelledby={sectionId(i)}>
                <h2 id={sectionId(i)} tabIndex={-1}>
                  {heading}
                </h2>
                <div dangerouslySetInnerHTML={{ __html: html(body) }} />
                {disclosure && figures.length ? (
                  <details className="report-disclosure">
                    <summary>{disclosure}</summary>
                    {figures}
                  </details>
                ) : (
                  figures
                )}
              </section>
            );
          })}
        </div>
      </div>

      <div className="report-end">
        <BackLink>← More writing</BackLink>
        {article.updatedDate ? (
          <span>
            Updated <time dateTime={article.updatedDate}>{article.updatedDateLabel}</time>
          </span>
        ) : article.footerNote ? (
          <span>{article.footerNote}</span>
        ) : null}
      </div>
    </article>
  );
}

function PlainArticle({ article }: { article: Article }) {
  const meta = [...new Set([article.category, article.date, article.writeupDateLabel || article.status])]
    .filter(Boolean)
    .join(" · ");
  return (
    <article className="article-page article-plain">
      <BackLink>← All writing</BackLink>
      <div className="eyebrow">{meta}</div>
      <h1>{article.title}</h1>
      <p className="lede">{article.summary}</p>
      <div className="prose">
        {article.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <div dangerouslySetInnerHTML={{ __html: html(body) }} />
          </section>
        ))}
      </div>
    </article>
  );
}
