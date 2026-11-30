"use client";

import { useEffect } from "react";

/**
 * Adds a single scroll-reveal observer for every element marked with
 * `data-reveal`. Content stays visible when JavaScript is unavailable or the
 * visitor prefers reduced motion, so this is a purely progressive enhancement.
 */
export function ScrollReveal() {
  // Remaining CSS animations keep running in background tabs in some browsers.
  // The document-level flag lets every animated layer pause while hidden.
  useEffect(() => {
    const root = document.documentElement;
    const syncVisibility = () => {
      if (document.hidden) {
        root.setAttribute("data-document-hidden", "true");
      } else {
        root.removeAttribute("data-document-hidden");
      }
    };

    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();
    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
      root.removeAttribute("data-document-hidden");
    };
  }, []);

  // Any element marked `data-animate` pauses its animations while it is outside
  // the viewport. Only interactive entrances and loading states carry the mark;
  // static colour washes need no animation at all.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const animated = Array.from(
      document.querySelectorAll<HTMLElement>("[data-animate]"),
    );
    if (animated.length === 0) return;

    const registered = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.removeAttribute("data-animation-paused");
          } else {
            entry.target.setAttribute("data-animation-paused", "");
          }
        }
      },
      { threshold: 0.01 },
    );

    const register = (element: Element) => {
      if (registered.has(element)) return;
      registered.add(element);
      observer.observe(element);
    };

    for (const element of animated) {
      register(element);
    }

    // Filter changes and dialogs create new animated nodes after the first
    // observation pass. Keep them under the same off-screen pause rule.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches("[data-animate]")) register(node);
          node.querySelectorAll("[data-animate]").forEach(register);
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      for (const element of animated) {
        element.removeAttribute("data-animation-paused");
      }
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cleanup = () => {};

    const setup = () => {
      const elements = Array.from(
        document.querySelectorAll<HTMLElement>("[data-reveal]"),
      );

      if (elements.length === 0) {
        return;
      }

      const root = document.documentElement;
      root.classList.add("reveal-ready");

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );

      const registered = new WeakSet<Element>();

      const register = (element: Element, immediate = false) => {
        if (registered.has(element)) return;
        registered.add(element);

        // Editor updates create entirely new nodes. Reveal those immediately so
        // changing one item can never leave the replacement cards stuck in the
        // hidden pre-reveal state.
        if (immediate || element.getBoundingClientRect().bottom < 0) {
          element.classList.add("is-revealed");
          return;
        }

        observer.observe(element);
      };

      for (const element of elements) {
        register(element);
      }

      // The private editor can add or replace content after mount. Newly rendered
      // [data-reveal] elements must join the same observer, otherwise they inherit
      // the hidden pre-reveal style forever and look as though they disappeared.
      const mutations = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node.matches("[data-reveal]")) register(node, true);
            node.querySelectorAll("[data-reveal]").forEach((element) =>
              register(element, true),
            );
          }
        }
      });

      mutations.observe(document.body, { childList: true, subtree: true });

      cleanup = () => {
        observer.disconnect();
        mutations.disconnect();
        root.classList.remove("reveal-ready");
      };
    };

    // Reveal setup reads layout for every marked element; keep that off the
    // critical path so first paint and hydration are not blocked by it.
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(setup, { timeout: 1200 });
      return () => {
        window.cancelIdleCallback(idleId);
        cleanup();
      };
    }

    const timer = setTimeout(setup, 1);
    return () => {
      clearTimeout(timer);
      cleanup();
    };
  }, []);

  return null;
}
