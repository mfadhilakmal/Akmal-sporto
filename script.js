/* =========================================================
   script.js — interactive behavior for the portfolio dossier
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initNavToggle();
  initScrollSpy();
  initScrollProgress();
  initReveal();
  initImagePlaceholders();
  initBackToTop();
});

/* Auto-update the year in the footer */
function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* Mobile navigation menu */
function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* Highlights the nav link matching the section currently in view */
function initScrollSpy() {
  const links = Array.from(document.querySelectorAll(".nav-link[href^='#']"));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* Reading-progress bar at the top of the page */
function initScrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;

  const update = () => {
    const doc = document.documentElement;
    const scrollTop = doc.scrollTop || document.body.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const percent = height > 0 ? (scrollTop / height) * 100 : 0;
    bar.style.width = `${percent}%`;
  };

  document.addEventListener("scroll", update, { passive: true });
  update();
}

/* Fade-in animation as ".reveal" elements enter the viewport */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (items.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((el) => observer.observe(el));
}

/**
 * Documentation photo placeholder system.
 * Each <img class="doc-photo"> is given a src like "images/pictures1.jpg".
 * If the file isn't available yet, the image is automatically replaced
 * with a placeholder showing its sequence number (e.g. "PICTURES 1")
 * plus a short hint, so the layout stays tidy before real photos are added.
 *
 * How to add your own photos:
 * 1. Save your photo inside the /images folder
 * 2. Name it following the sequence: pictures1.jpg, pictures2.jpg, pictures3.jpg, etc.
 * 3. Make sure the file extension matches (.jpg/.jpeg/.png) or adjust the
 *    src attribute in index.html if you use a different extension.
 */
function initImagePlaceholders() {
  const photos = document.querySelectorAll(".doc-photo");

  photos.forEach((img) => {
    const frame = img.closest(".doc-photo-frame, .cover-photo-frame");
    const placeholder = frame ? frame.querySelector(".photo-placeholder") : null;

    const showPlaceholder = () => {
      img.hidden = true;
      if (placeholder) placeholder.hidden = false;
    };

    if (img.complete) {
      if (img.naturalWidth === 0) showPlaceholder();
    }

    img.addEventListener("error", showPlaceholder, { once: true });
  });
}

/* Back-to-top button */
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;

  const toggleVisibility = () => {
    const shouldShow = window.scrollY > 600;
    btn.hidden = !shouldShow;
  };

  document.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
