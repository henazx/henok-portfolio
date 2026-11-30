"use client";

import {
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Maximize2 } from "lucide-react";

import { useLanguage } from "@/components/i18n/LanguageProvider";
import type { ProjectImage } from "@/types";
import styles from "./ProjectLightbox.module.css";

type DialogComponent = typeof import("./ProjectLightboxDialog").ProjectLightboxDialog;

interface ProjectLightboxProps {
  images: ProjectImage[];
  projectName: string;
  className?: string;
  label?: string;
  children?: ReactNode;
}

export function ProjectLightbox({
  images,
  projectName,
  className,
  label,
  children,
}: ProjectLightboxProps) {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [Dialog, setDialog] = useState<DialogComponent | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const navigate = useCallback((update: (index: number) => number) => {
    setOpenIndex((current) => update(current ?? 0));
  }, []);

  // A plain runtime import is intentionally used instead of `next/dynamic`:
  // it keeps the dialog chunk out of the initial document entirely.
  const loadDialog = useCallback(() => {
    void import("./ProjectLightboxDialog").then((module) => {
      setDialog(() => module.ProjectLightboxDialog);
    });
  }, []);

  if (images.length === 0) return null;

  const activeIndex = Math.min(openIndex ?? 0, images.length - 1);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${className ?? ""}`}
        onClick={() => {
          loadDialog();
          setOpenIndex(0);
        }}
        aria-label={
          label ??
          `${t("View")} ${t(projectName)} ${t("images in full size")}`
        }
      >
        {children ?? <Maximize2 aria-hidden="true" />}
      </button>

      {openIndex !== null && Dialog ? (
        <Dialog
          images={images}
          projectName={projectName}
          activeIndex={activeIndex}
          triggerRef={triggerRef}
          onNavigate={navigate}
          onClose={close}
        />
      ) : null}
    </>
  );
}
