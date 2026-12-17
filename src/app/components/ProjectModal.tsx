"use client";

import { useEffect, useId, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";

type ModalProps = {
  project: Project;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectModal({ project, onClose }: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, []);

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialogRef.current) return;
    const focusable =
      dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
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

  return createPortal(
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
      onKeyDown={trapFocus}
    >
      <div
        className="project-modal"
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        <header className="modal-header">
          <div>
            <p className="project-index modal-index">Case Study</p>
            <h2 id={titleId}>{project.title}</h2>
            <div className="modal-ctas">
              {project.href && (
                <a
                  className="modal-cta"
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit build ↗
                </a>
              )}
              {project.articleSlug && (
                <Link className="modal-cta" href={`/writing/${project.articleSlug}`}>
                  Read the writeup →
                </Link>
              )}
            </div>
          </div>
        </header>

        <div className="modal-sections">
          <div className="modal-section">
            <p className="modal-label">The Problem</p>
            <p className="modal-section-text">{project.details.problem}</p>
          </div>

          <div className="modal-section">
            <p className="modal-label">What I Built</p>
            <p className="modal-section-text">{project.details.modalDetail}</p>
          </div>

          <div className="modal-section modal-section-impact">
            <p className="modal-label">Results</p>
            <p className="modal-section-text">{project.details.impact}</p>
          </div>
        </div>

        {project.details.screenshots && project.details.screenshots.length > 0 && (
          <div className="modal-screenshots">
            {project.details.screenshots.map((src, i) => (
              <div key={i} className="modal-screenshot-frame">
                <Image
                  src={src}
                  alt={`${project.title} screenshot ${i + 1}`}
                  width={900}
                  height={506}
                  style={{ width: "100%", height: "auto" }}
                  sizes="(max-width: 900px) 95vw, 900px"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}

        <p className="modal-built-with">{project.details.builtWith}</p>
      </div>
    </div>,
    document.body
  );
}
