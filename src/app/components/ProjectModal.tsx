"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { projectMedia, type Project, type ProjectMedia } from "@/data/projects";
import { TechList } from "./TechList";

type ModalProps = {
  projects: Project[];
  index: number;
  onNavigate: (index: number) => void;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

// The gallery panel is roughly half the popup width on desktop.
const GALLERY_SIZES = "(max-width: 900px) 95vw, 640px";

const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectModal({ projects, index, onNavigate, onClose }: ModalProps) {
  const project = projects[index];
  const total = projects.length;
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const go = (step: number) => onNavigate((index + step + total) % total);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, []);

  // ← / → step between projects; leave arrow keys alone inside a video (seeking).
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if ((event.target as HTMLElement | null)?.closest("video")) return;
      event.preventDefault();
      onNavigate((index + (event.key === "ArrowRight" ? 1 : -1) + total) % total);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [index, total, onNavigate]);

  // New project: start reading from the top, and warm up the neighbours' first images.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
    for (const neighbour of [projects[(index + 1) % total], projects[(index - 1 + total) % total]]) {
      const first = projectMedia(neighbour).find((m) => m.type === "image");
      if (!first) continue;
      const { props } = getImageProps({ src: first.src, alt: "", fill: true, sizes: GALLERY_SIZES });
      const img = new window.Image();
      img.sizes = props.sizes ?? GALLERY_SIZES;
      if (props.srcSet) img.srcset = props.srcSet;
      img.src = props.src;
    }
  }, [index, projects, total]);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !overlayRef.current) return;
    const focusable = overlayRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const { details } = project;

  return createPortal(
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      onKeyDown={trapFocus}
      ref={overlayRef}
    >
      <button
        type="button"
        className="modal-side-nav modal-side-prev"
        onClick={(e) => {
          e.stopPropagation();
          go(-1);
        }}
        aria-label="Previous project"
      >
        <span aria-hidden="true">‹</span>
      </button>
      <button
        type="button"
        className="modal-side-nav modal-side-next"
        onClick={(e) => {
          e.stopPropagation();
          go(1);
        }}
        aria-label="Next project"
      >
        <span aria-hidden="true">›</span>
      </button>
      <div className="project-modal" ref={dialogRef} onClick={(e) => e.stopPropagation()}>
        <ProjectGallery key={project.title} project={project} />

        <div className="modal-body" ref={bodyRef}>
          <div className="modal-topbar">
            <p className="modal-counter">
              <span aria-label={`Project ${index + 1} of ${total}`}>
                {pad(index + 1)} / {pad(total)}
              </span>
              {project.date && <span> · {project.date}</span>}
            </p>
            <button
              ref={closeRef}
              type="button"
              className="modal-nav-button modal-close"
              onClick={onClose}
              aria-label="Close details"
            >
              ×
            </button>
          </div>

          <h2 id={titleId} className="modal-title">
            {project.title}
          </h2>
          <p className="modal-deck">{details.summary}</p>

          {(project.href || project.articleSlug) && (
            <div className="modal-actions">
              {project.href && (
                <a className="modal-primary" href={project.href} target="_blank" rel="noreferrer">
                  Visit build <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.articleSlug && (
                <Link className="modal-textlink" href={`/writing/${project.articleSlug}`}>
                  Read the writeup <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
          )}

          <div className="modal-story">
            <section className="modal-section">
              <h3 className="modal-label">The problem</h3>
              <p>{details.problem}</p>
            </section>
            <section className="modal-section">
              <h3 className="modal-label">What I built</h3>
              <p>{details.modalDetail}</p>
            </section>
            <section className="modal-section modal-section-results">
              <h3 className="modal-label">Results</h3>
              <p>{details.impact}</p>
            </section>
          </div>

          <div className="modal-built-with">
            <span className="modal-label">Built with</span>
            <TechList className="tech-list" text={details.builtWith} />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

function ProjectGallery({ project }: { project: Project }) {
  const media = projectMedia(project);
  const [active, setActive] = useState(0);
  const item = media[active];
  if (!item) return <div className="modal-media modal-media-empty" />;

  return (
    <div className="modal-media">
      <div className="modal-media-main">
        {item.type === "video" ? (
          <video
            key={item.src}
            className="modal-media-video"
            src={item.src}
            poster={item.poster}
            controls
            playsInline
            preload="none"
            aria-label={item.alt}
          />
        ) : (
          <a
            className="modal-media-image"
            href={item.src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open full-size image: ${item.alt}`}
          >
            <Image src={item.src} alt={item.alt} fill sizes={GALLERY_SIZES} style={{ objectFit: "contain" }} />
          </a>
        )}
      </div>

      {media.length > 1 && (
        <ul className="modal-thumbs" aria-label="Project media">
          {media.map((m, i) => (
            <li key={m.src}>
              <button
                type="button"
                className={`modal-thumb${i === active ? " is-active" : ""}`}
                aria-current={i === active}
                aria-label={`${m.type === "video" ? "Play video" : "Show image"} ${i + 1} of ${media.length}`}
                onClick={() => setActive(i)}
              >
                <Image src={thumbSrc(m)} alt="" fill sizes="96px" style={{ objectFit: "cover" }} />
                {m.type === "video" && (
                  <span className="modal-thumb-play" aria-hidden="true">
                    ▶
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const thumbSrc = (m: ProjectMedia) => (m.type === "video" ? m.poster : m.src);
