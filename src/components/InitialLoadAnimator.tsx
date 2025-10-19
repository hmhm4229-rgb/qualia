"use client";

import { useEffect } from "react";

const TARGET_SELECTOR = [
  "[data-pop]",
  "button",
  "a[role='button']",
  "nav[role='navigation'] a",
  ".btn",
  ".icon-button",
].join(",");

const MAX_DELAY_MS = 240;
const STEP_MS = 30;
const CLEANUP_DELAY = 800;

declare global {
  interface Window {
    __qualiaPopInitialized?: boolean;
  }
}

export default function InitialLoadAnimator() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.__qualiaPopInitialized) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      window.__qualiaPopInitialized = true;
      return;
    }

    const elements = Array.from(document.querySelectorAll<HTMLElement>(TARGET_SELECTOR));
    if (!elements.length) {
      window.__qualiaPopInitialized = true;
      return;
    }

    elements.forEach((element, index) => {
      const delay = Math.min(index * STEP_MS, MAX_DELAY_MS);
      element.style.setProperty("--pop-delay", `${delay}ms`);
      element.classList.add("pop-scale");
    });

    const cleanupTimer = window.setTimeout(() => {
      elements.forEach((element) => {
        element.classList.remove("pop-scale");
        element.style.removeProperty("--pop-delay");
      });
    }, MAX_DELAY_MS + CLEANUP_DELAY);

    window.__qualiaPopInitialized = true;

    return () => {
      window.clearTimeout(cleanupTimer);
      elements.forEach((element) => {
        element.classList.remove("pop-scale");
        element.style.removeProperty("--pop-delay");
      });
    };
  }, []);

  return null;
}

