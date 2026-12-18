/* =========================================================
   script.js — interactive behavior for the portfolio dossier
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const scroller = document.getElementById("portfolioScroller");
  if (!scroller) return;

  const panels = Array.from(scroller.children).filter((child) => child.tagName === "SECTION");
  const sections = panels.filter((panel) => panel.id);
  const isHorizontal = window.matchMedia("(min-width: 721px)");

  initYear();
  initNavToggle();
  initSectionNavigation(scroller, sections, isHorizontal);
  initScrollProgress(scroller, isHorizontal);
  initReveal(scroller, isHorizontal);
  initParallax(scroller, sections, isHorizontal);
  initTiltCards(isHorizontal);
  initImagePlaceholders();
});

function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
}

function initSectionNavigation(scroller, sections, isHorizontal) {
  const dots = document.createElement("nav");
  dots.className = "section-dots";
  dots.setAttribute("aria-label", "Section navigation");
  const dotButtons = sections.map((section, index) => {
    const heading = section.querySelector("h1, h2");
    const name = heading ? heading.textContent.trim() : section.id;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "section-dot";
    button.setAttribute("aria-label", `Go to ${name} section`);
    button.addEventListener("click", () => navigateTo(section, scroller, isHorizontal));
    dots.append(button);
    return button;
  });
  document.body.append(dots);

  let activeIndex = 0;
  let framePending = false;
  let suppressClickUntil = 0;
  let wheelLockUntil = 0;

  const updateActivePanel = () => {
    framePending = false;
    let panelIndex;
    if (isHorizontal.matches) {
      panelIndex = Math.round(scroller.scrollLeft / scroller.clientWidth);
    } else {
      const viewportCenter = window.innerHeight / 2;
      panelIndex = panelsNearestViewport(sections, viewportCenter);
    }

    activeIndex = Math.max(0, Math.min(panelIndex, sections.length - 1));
    dotButtons.forEach((button, index) => {
      button.setAttribute("aria-current", index === activeIndex ? "true" : "false");
    });

    const activeId = sections[activeIndex].id;
    document.querySelectorAll(".nav-link[href^='#']").forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
    });
  };

  const scheduleUpdate = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateActivePanel);
  };

  const anchors = document.querySelectorAll("a[href^='#']");
  anchors.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        return;
      }
      const target = document.getElementById(link.hash.slice(1));
      if (!target || !sections.includes(target)) return;
      event.preventDefault();
      navigateTo(target, scroller, isHorizontal);
      window.history.replaceState(null, "", link.hash);
      const nav = document.getElementById("mainNav");
      const toggle = document.getElementById("navToggle");
      if (nav && toggle) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  scroller.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);

  // Satu gerakan roda berpindah satu panel, termasuk saat kursor di header.
  document.addEventListener("wheel", (event) => {
    if (!isHorizontal.matches) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest("input, textarea, select, [contenteditable='true']")) return;
    const panel = target ? target.closest("section") : null;
    const canScrollVertically = panel
      && panel.scrollHeight > panel.clientHeight
      && event.deltaY !== 0
      && ((event.deltaY < 0 && panel.scrollTop > 0)
        || (event.deltaY > 0 && panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1));
    if (canScrollVertically && event.deltaX === 0) return;
    const distance = event.deltaX || event.deltaY;
    if (distance === 0) return;
    event.preventDefault();
    if (Date.now() < wheelLockUntil) return;
    const currentIndex = Math.round(scroller.scrollLeft / scroller.clientWidth);
    const direction = distance > 0 ? 1 : -1;
    const nextIndex = Math.max(0, Math.min(currentIndex + direction, sections.length - 1));
    if (nextIndex === currentIndex) return;
    wheelLockUntil = Date.now() + 500;
    navigateTo(sections[nextIndex], scroller, isHorizontal);
  }, { passive: false });

  // Drag mouse pada area kosong; link dan tombol tetap dapat diklik.
  let dragStartX = 0;
  let dragStartScroll = 0;
  let isDragging = false;
  scroller.addEventListener("pointerdown", (event) => {
    if (!isHorizontal.matches || event.pointerType !== "mouse" || event.button !== 0) return;
    if (event.target.closest("a, button, input, textarea, select, [contenteditable='true']")) return;
    dragStartX = event.clientX;
    dragStartScroll = scroller.scrollLeft;
    isDragging = true;
    scroller.setPointerCapture(event.pointerId);
  });
  scroller.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    const distance = event.clientX - dragStartX;
    if (Math.abs(distance) > 4) {
      scroller.classList.add("is-dragging");
      scroller.scrollLeft = dragStartScroll - distance;
      event.preventDefault();
    }
  });
  const finishDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    if (scroller.classList.contains("is-dragging")) {
      suppressClickUntil = Date.now() + 80;
      scroller.classList.remove("is-dragging");
    }
  };
  scroller.addEventListener("pointerup", finishDrag);
  scroller.addEventListener("pointercancel", finishDrag);

  document.addEventListener("keydown", (event) => {
    if (!isHorizontal.matches || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.matches("input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = Math.max(0, Math.min(activeIndex + step, sections.length - 1));
      navigateTo(sections[next], scroller, isHorizontal);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const target = event.key === "Home" ? sections[0] : sections[sections.length - 1];
      navigateTo(target, scroller, isHorizontal);
    }
  });

  if (window.location.hash) {
    const initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget && sections.includes(initialTarget)) {
      window.requestAnimationFrame(() => navigateTo(initialTarget, scroller, isHorizontal, false));
    }
  }
  updateActivePanel();
}

function panelsNearestViewport(sections, viewportCenter) {
  let nearest = 0;
  let nearestDistance = Infinity;
  sections.forEach((section, index) => {
    const rect = section.getBoundingClientRect();
    const distance = Math.abs((rect.top + rect.bottom) / 2 - viewportCenter);
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
}

function navigateTo(section, scroller, isHorizontal, smooth = true) {
  const behavior = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "smooth"
    : "auto";
  if (isHorizontal.matches) {
    const left = section.getBoundingClientRect().left
      + scroller.scrollLeft
      - scroller.getBoundingClientRect().left;
    scroller.scrollTo({ left, behavior });
  } else {
    section.scrollIntoView({ behavior, block: "start" });
  }
}

function initScrollProgress(scroller, isHorizontal) {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;

  const update = () => {
    if (isHorizontal.matches) {
      const distance = scroller.scrollWidth - scroller.clientWidth;
      const percent = distance > 0 ? (scroller.scrollLeft / distance) * 100 : 0;
      bar.style.width = `${percent}%`;
      bar.style.height = "3px";
    } else {
      const doc = document.documentElement;
      const distance = doc.scrollHeight - doc.clientHeight;
      const percent = distance > 0 ? (doc.scrollTop / distance) * 100 : 0;
      bar.style.width = "3px";
      bar.style.height = `${percent}%`;
    }
  };
  scroller.addEventListener("scroll", update, { passive: true });
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function initReveal(scroller, isHorizontal) {
  const items = document.querySelectorAll(".reveal");
  if (items.length === 0) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { root: isHorizontal.matches ? scroller : null, threshold: 0.12 });
  items.forEach((item) => observer.observe(item));
}

function initParallax(scroller, sections, isHorizontal) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const update = () => {
    const viewportLeft = scroller.getBoundingClientRect().left;
    const viewportWidth = scroller.clientWidth || window.innerWidth;
    sections.forEach((section) => {
      const offset = section.getBoundingClientRect().left - viewportLeft;
      const parallax = isHorizontal.matches ? -offset * 0.08 : 0;
      section.style.setProperty("--parallax-x", `${parallax}px`);
    });
  };
  scroller.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
}

function initTiltCards(isHorizontal) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = document.querySelectorAll(".cable, .cert-card, .honor-card, .visa-entry");
  cards.forEach((card) => {
    card.classList.add("tilt-card");
    card.addEventListener("pointermove", (event) => {
      if (!isHorizontal.matches || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty("--tilt-x", `${(0.5 - y) * 3}deg`);
      card.style.setProperty("--tilt-y", `${(x - 0.5) * 3}deg`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });
}

function initImagePlaceholders() {
  document.querySelectorAll(".doc-photo").forEach((img) => {
    const frame = img.closest(".doc-photo-frame, .cover-photo-frame");
    const placeholder = frame ? frame.querySelector(".photo-placeholder") : null;
    const showPlaceholder = () => {
      img.hidden = true;
      if (placeholder) placeholder.hidden = false;
    };
    if (img.complete && img.naturalWidth === 0) showPlaceholder();
    img.addEventListener("error", showPlaceholder, { once: true });
  });
}
