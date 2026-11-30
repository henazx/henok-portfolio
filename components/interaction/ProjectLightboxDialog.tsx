"use client";

import Image from "next/image";
import { useEffect, useRef, type RefObject } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { useLanguage } from "@/components/i18n/LanguageProvider";
import { bypassImageOptimization } from "@/lib/image";
import type { ProjectImage } from "@/types";
import styles from "./ProjectLightbox.module.css";

interface ProjectLightboxDialogProps {
  images: ProjectImage[];
  projectName: string;
  activeIndex: number;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onNavigate: (update: (index: number) => number) => void;
  onClose: () => void;
}

/** Loaded only after a visitor opens the gallery. */
export function ProjectLightboxDialog({
  images,
  projectName,
  activeIndex,
  triggerRef,
  onNavigate,
  onClose,
}: ProjectLightboxDialogProps) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const active = images[Math.min(activeIndex, images.length - 1)];

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const restoreTarget = triggerRef.current ?? previousFocus;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "ArrowRight" && images.length > 1) {
        event.preventDefault();
        onNavigate((index) => (index + 1) % images.length);
        return;
      }

      if (event.key === "ArrowLeft" && images.length > 1) {
        event.preventDefault();
        onNavigate((index) => (index - 1 + images.length) % images.length);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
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

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreTarget?.focus();
    };
  }, [images.length, onClose, onNavigate, triggerRef]);

  if (!active) return null;

  return (
    <div
      className={styles.overlay}
      data-animate
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={`${t(projectName)} ${t("image gallery")}`}
      >
        <div className={styles.bar}>
          <span>
            {t(projectName)} · {activeIndex + 1} / {images.length}
          </span>
          <button
            ref={closeRef}
            type="button"
            className={styles.iconButton}
            onClick={onClose}
            aria-label={t("Close image gallery")}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className={styles.stage}>
          <Image
            key={active.src}
            src={active.src}
            alt={t(active.alt)}
            fill
            unoptimized={bypassImageOptimization(active.src)}
            sizes="100vw"
            className={styles.image}
          />

          {images.length > 1 ? (
            <>
              <button
                type="button"
                className={`${styles.iconButton} ${styles.previous}`}
                onClick={() =>
                  onNavigate((index) => (index - 1 + images.length) % images.length)
                }
                aria-label={t("Previous image")}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`${styles.iconButton} ${styles.next}`}
                onClick={() =>
                  onNavigate((index) => (index + 1) % images.length)
                }
                aria-label={t("Next image")}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        {active.alt ? (
          <p className={styles.caption}>{t(active.alt)}</p>
        ) : null}
      </div>
    </div>
  );
}
