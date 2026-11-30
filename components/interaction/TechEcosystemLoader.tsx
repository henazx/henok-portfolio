"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import styles from "./TechEcosystem.module.css";

type ConstellationComponent =
  typeof import("./TechEcosystem").TechEcosystem;

/** The decorative constellation is loaded only when it approaches the viewport. */
export function TechEcosystemLoader() {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [Constellation, setConstellation] =
    useState<ConstellationComponent | null>(null);

  // A plain runtime import keeps this chunk out of the initial document.
  const load = useCallback(() => {
    void import("./TechEcosystem").then((module) => {
      setConstellation(() => module.TechEcosystem);
    });
  }, []);

  useEffect(() => {
    const element = placeholderRef.current;
    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      queueMicrotask(load);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [load]);

  return (
    <div ref={placeholderRef} className={styles.ecosystemPlaceholder}>
      {Constellation ? <Constellation /> : null}
    </div>
  );
}
