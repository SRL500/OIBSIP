"use strict";

// ── Scroll-triggered fade-in animations ─────────────────────────────────────
// Uses IntersectionObserver — a modern browser API that fires a callback
// whenever an element enters or leaves the viewport. Much more performant
// than listening to the scroll event.

const FADE_TARGETS = [
  ".profile",
  ".pillar",
  ".timeline__item",
  ".achievement-col",
  ".quote--tech",
  ".quote--sun",
  ".quote--special",
];

function initScrollAnimations() {
  const style = document.createElement("style");
  style.textContent = `
    .fade-hidden {
      opacity: 0;
      transform: translateY(32px);
      transition: opacity 0.7s ease, transform 0.7s ease;
    }
    .fade-visible {
      opacity: 1;
      transform: translateY(0);
    }
  `;
  document.head.appendChild(style);

  const elements = document.querySelectorAll(FADE_TARGETS.join(","));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger each element slightly so they don't all pop in at once
          setTimeout(() => {
            entry.target.classList.remove("fade-hidden");
            entry.target.classList.add("fade-visible");
          }, i * 80);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => {
    el.classList.add("fade-hidden");
    observer.observe(el);
  });
}

// ── Smooth scroll for the CTA button ────────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

// ── Subtle parallax on hero title ────────────────────────────────────────────
function initHeroParallax() {
  const hero = document.querySelector(".hero__content");
  if (!hero) return;

  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      hero.style.transform = `translateY(${scrolled * 0.25}px)`;
      hero.style.opacity = `${1 - scrolled / (window.innerHeight * 0.8)}`;
    }
  }, { passive: true });
}

// ── Boot ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initScrollAnimations();
  initSmoothScroll();
  initHeroParallax();
});
