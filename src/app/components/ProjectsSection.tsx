"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { ComponentType, KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BrainIcon,
  ChartIcon,
  BotIcon,
  GlobeIcon,
  SearchIcon,
  ShipIcon,
  CodeIcon,
  MapIcon,
  FileTextIcon,
  ShieldIcon,
  LayersIcon,
  DatabaseIcon,
  GitHubIcon,
} from "@/app/icons";
import { projects } from "@/data/projects";
import { articles, listDate } from "@/data/writing";
import { ProjectModal } from "./ProjectModal";

const iconComponents: Record<string, ComponentType> = {
  brain: BrainIcon,
  chart: ChartIcon,
  bot: BotIcon,
  globe: GlobeIcon,
  search: SearchIcon,
  ship: ShipIcon,
  code: CodeIcon,
  map: MapIcon,
  "file-text": FileTextIcon,
  shield: ShieldIcon,
  layers: LayersIcon,
  database: DatabaseIcon,
};

type Tab = "projects" | "writing";

const TABS: { id: Tab; label: string }[] = [
  { id: "projects", label: "Active Projects" },
  { id: "writing", label: "Writing" },
];

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" role="img" aria-hidden="true">
      <path
        d="M5 8l5 5 5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectsSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [showScrollHint, setShowScrollHint] = useState(true);
  // "/#writing" (used by the article pages' back links) opens the Writing tab.
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => "");
  const [chosenTab, setActiveTab] = useState<Tab | null>(null);
  const activeTab: Tab = chosenTab ?? (hash === "#writing" ? "writing" : "projects");
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({
    projects: null,
    writing: null,
  });
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafId = useRef<number>(0);

  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Close only the topmost layer.
      if (lightboxSrc) setLightboxSrc(null);
      else setSelectedIndex(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxSrc]);

  useEffect(() => {
    if (!lightboxSrc) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    lightboxCloseRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, [lightboxSrc]);

  const evaluateScroll = useCallback(() => {
    cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => {
      const el = trackRef.current;
      if (!el) return;
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowScrollHint(scrollTop + clientHeight < scrollHeight - 12);
    });
  }, []);

  useEffect(() => {
    const element = trackRef.current;
    if (!element) return;
    evaluateScroll();
    element.addEventListener("scroll", evaluateScroll, { passive: true });
    window.addEventListener("resize", evaluateScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId.current);
      element.removeEventListener("scroll", evaluateScroll);
      window.removeEventListener("resize", evaluateScroll);
    };
  }, [evaluateScroll, activeTab]);

  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const index = TABS.findIndex((t) => t.id === activeTab);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = TABS[(index + step + TABS.length) % TABS.length].id;
    setActiveTab(next);
    tabRefs.current[next]?.focus();
  };

  const handleScrollHint = () => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ top: el.clientHeight * 0.75, behavior: "smooth" });
  };

  return (
    <section
      className="projects-section"
      data-animate
      style={{ animationDelay: "0.2s" }}
    >
      <header className="projects-header">
        <div className="projects-tabs" role="tablist" aria-label="Portfolio sections">
          {TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                className={`projects-tab${selected ? " projects-title" : ""}`}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={handleTabKey}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {activeTab === "writing" ? (
        <div
          className="writing-panel"
          id="panel-writing"
          role="tabpanel"
          aria-labelledby="tab-writing"
        >
          <ul className="writing-list">
            {articles.map((article) => (
              <li key={article.slug}>
                <Link className="writing-item" href={`/writing/${article.slug}`}>
                  <span className="writing-date">
                    {article.category} · {listDate(article)}
                  </span>
                  <span className="writing-title">
                    {article.title}
                    <span className="writing-arrow" aria-hidden="true">→</span>
                  </span>
                  <span className="writing-summary">{article.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
      <div
        className="projects-viewport"
        id="panel-projects"
        role="tabpanel"
        aria-labelledby="tab-projects"
      >
        <div
          className="projects-track"
          role="list"
          aria-label="Projects list"
          ref={trackRef}
        >
          {projects.map((project, index) => {
            const IconComponent =
              project.iconKey ? iconComponents[project.iconKey] : null;
            const thumbnail = project.details.screenshots?.[0];
            return (
              <article
                key={project.title}
                className={`project-card${project.featured ? " project-card-featured" : ""}`}
                data-animate
                style={{ animationDelay: `${0.35 + index * 0.04}s` }}
                role="listitem"
              >
                <div
                  className={`project-thumb${thumbnail ? " project-thumb-clickable" : ""}`}
                  onClick={thumbnail ? () => setLightboxSrc(thumbnail) : undefined}
                  role={thumbnail ? "button" : undefined}
                  aria-label={thumbnail ? `Expand ${project.title} screenshot` : undefined}
                  tabIndex={thumbnail ? 0 : undefined}
                  onKeyDown={thumbnail ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setLightboxSrc(thumbnail); } } : undefined}
                >
                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={`${project.title} preview`}
                      width={320}
                      height={220}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      sizes="(max-width: 520px) 130px, (max-width: 760px) 40vw, 420px"
                    />
                  ) : (
                    <div className="project-thumb-empty">
                      {IconComponent && <IconComponent />}
                    </div>
                  )}
                </div>

                <div className="project-content-side">
                  {thumbnail && IconComponent && (
                    <div className="project-icon-display">
                      <IconComponent />
                    </div>
                  )}
                  <div className="project-top">
                    <div>
                      <span className="project-index">
                        {String(index + 1).padStart(2, "0")}
                        {project.date && (
                          <span className="project-date"> · {project.date}</span>
                        )}
                      </span>
                      {project.featured && (
                        <span className="project-featured-badge">Featured</span>
                      )}
                      <h3 className="project-title">{project.title}</h3>
                    </div>
                  </div>
                  <div className="project-body">
                    <p className="project-summary">{project.details.summary}</p>
                    <div className="project-actions">
                      <button
                        className="project-action"
                        type="button"
                        onClick={() => setSelectedIndex(index)}
                      >
                        Project details
                      </button>
                      {project.articleSlug && (
                        <Link
                          className="project-action"
                          href={`/writing/${project.articleSlug}`}
                        >
                          Writeup
                        </Link>
                      )}
                      {project.githubUrl && (
                        <a
                          className="project-action project-action-github"
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`View ${project.title} on GitHub`}
                        >
                          <span className="github-icon-small">
                            <GitHubIcon />
                          </span>
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="project-foot">
                    <span className="project-built-with">
                      {project.details.builtWith}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {showScrollHint && (
          <button
            className="scroll-arrow"
            onClick={handleScrollHint}
            aria-label="Scroll projects"
            type="button"
          >
            <ChevronDownIcon />
          </button>
        )}
      </div>
      )}

      {selectedIndex !== null && (
        <ProjectModal
          projects={projects}
          index={selectedIndex}
          onNavigate={setSelectedIndex}
          onClose={() => setSelectedIndex(null)}
        />
      )}

      {lightboxSrc && createPortal(
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxSrc(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <div className="lightbox-frame" onClick={(e) => e.stopPropagation()}>
            <button
              ref={lightboxCloseRef}
              className="lightbox-close"
              onClick={() => setLightboxSrc(null)}
              aria-label="Close image"
              type="button"
            >
              ×
            </button>
            <Image
              src={lightboxSrc}
              alt="Project screenshot expanded"
              width={1400}
              height={900}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
              sizes="95vw"
              priority
            />
          </div>
        </div>,

        document.body
      )}
    </section>
  );
}
