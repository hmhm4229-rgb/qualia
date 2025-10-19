"use client";

import { useEffect } from "react";

const SELECTOR = [
  "button",
  "a[role='button']",
  "a[data-qa^='nav']",
  "nav[role='navigation'] a",
  ".btn",
  ".pill",
  ".icon-button",
  "[data-pop]",
].join(",");

const MAX_DELAY = 280;
const STEP = 35;
const CLEANUP_BUFFER = 800;

export default function InitialLoadAnimator() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduce) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(SELECTOR));
    if (!elements.length) return;

    elements.forEach((el, index) => {
      const delay = Math.min(index * STEP, MAX_DELAY);
      el.style.setProperty("--pop-delay", `${delay}ms`);
      el.classList.add("pop-scale");
    });

    const cleanup = window.setTimeout(() => {
      elements.forEach((el) => {
        el.classList.remove("pop-scale");
        el.style.removeProperty("--pop-delay");
      });
    }, MAX_DELAY + CLEANUP_BUFFER);

    return () => {
      window.clearTimeout(cleanup);
      elements.forEach((el) => {
        el.classList.remove("pop-scale");
        el.style.removeProperty("--pop-delay");
      });
    };
  }, []);

  return null;
}

