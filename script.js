/* ==========================================================================
   BLOOMORE — script.js
   Vanilla JS: scroll reveals, active nav states, cursor, parallax, progress
   ========================================================================== */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  /* ------------------------------------------------------------------
     Footer year
  ------------------------------------------------------------------ */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Navbar: solid on scroll + active link tracking
  ------------------------------------------------------------------ */
  const nav = document.getElementById("nav");
  const navLinks = document.querySelectorAll(".nav__links a[data-nav]");
  const bottomNavItems = document.querySelectorAll(".bottom-nav__item[data-nav]");
  const progressFill = document.querySelector(".progress-bar__fill");

  const sections = [
    { id: "top", el: document.getElementById("top") },
    { id: "agencia", el: document.getElementById("agencia") },
    { id: "servicos", el: document.getElementById("servicos") },
    { id: "projetos", el: document.getElementById("projetos") },
    { id: "processo", el: document.getElementById("processo") },
    { id: "contato", el: document.getElementById("contato") },
  ].filter((s) => s.el);

  function onScrollHeader() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 24);

    // scroll progress
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressFill) progressFill.style.width = pct + "%";
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        onScrollHeader();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
  onScrollHeader();

  /* Active section tracking via IntersectionObserver */
  const setActive = (id) => {
    navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
    bottomNavItems.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
  };

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    sections.forEach((s) => sectionObserver.observe(s.el));
  }

  /* ------------------------------------------------------------------
     Reveal-on-scroll for [data-reveal] elements
  ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const parent = el.closest(".agency__pillars, .services__list, .projects__list, .process__timeline");
            let delay = 0;
            if (parent) {
              const siblings = Array.from(parent.children).filter((c) => c.hasAttribute("data-reveal"));
              const idx = siblings.indexOf(el);
              delay = Math.max(idx, 0) * 70;
            }
            setTimeout(() => el.classList.add("is-visible"), delay);
            revealObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Process timeline progress fill
  ------------------------------------------------------------------ */
  const processSection = document.querySelector(".process__timeline");
  const processFill = document.querySelector(".process__line-fill");
  const processSteps = document.querySelectorAll(".process__step");

  if (processSection && "IntersectionObserver" in window) {
    const stepObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
        const visibleCount = document.querySelectorAll(".process__step.is-visible").length;
        if (processFill) {
          const pct = (visibleCount / processSteps.length) * 100;
          const isMobile = window.innerWidth <= 860;
          if (isMobile) {
            processFill.style.height = pct + "%";
          } else {
            processFill.style.width = pct + "%";
          }
        }
      },
      { threshold: 0.5 }
    );
    processSteps.forEach((step) => stepObserver.observe(step));
  }

  /* ------------------------------------------------------------------
     Statement section: word-by-word reveal
  ------------------------------------------------------------------ */
  const statementWords = document.querySelectorAll(".statement__text .word");
  if (statementWords.length && "IntersectionObserver" in window) {
    const wordObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statementWords.forEach((word, i) => {
              setTimeout(() => word.classList.add("is-visible"), i * 70);
            });
            wordObserver.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    wordObserver.observe(document.querySelector(".statement"));
  } else {
    statementWords.forEach((w) => w.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Custom cursor (desktop only, subtle)
  ------------------------------------------------------------------ */
  const cursorDot = document.querySelector(".cursor-dot");
  if (cursorDot && !isCoarsePointer) {
    let mouseX = 0, mouseY = 0;
    let curX = 0, curY = 0;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.classList.add("is-active");
    });

    function animateCursor() {
      curX += (mouseX - curX) * 0.18;
      curY += (mouseY - curY) * 0.18;
      cursorDot.style.transform = `translate(${curX}px, ${curY}px)`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const hoverTargets = document.querySelectorAll("a, button, .service-row, .project");
    hoverTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => cursorDot.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursorDot.classList.remove("is-hover"));
    });

    document.addEventListener("mouseleave", () => cursorDot.classList.remove("is-active"));
  }

  /* ------------------------------------------------------------------
     Hero: subtle mouse-based parallax on the bloom graphic
  ------------------------------------------------------------------ */
  const heroBloom = document.querySelector(".hero__bloom");
  const hero = document.querySelector(".hero");

  if (heroBloom && hero && !prefersReducedMotion && !isCoarsePointer) {
    let targetX = 0, targetY = 0, curBX = 0, curBY = 0;

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = relX * 26;
      targetY = relY * 26;
    });

    function animateBloom() {
      curBX += (targetX - curBX) * 0.06;
      curBY += (targetY - curBY) * 0.06;
      heroBloom.style.transform = `translate(${curBX}px, calc(-50% + ${curBY}px))`;
      requestAnimationFrame(animateBloom);
    }
    animateBloom();
  }

  /* Very light parallax on scroll for hero content */
  if (!prefersReducedMotion) {
    const heroContent = document.querySelector(".hero__content");
    window.addEventListener(
      "scroll",
      () => {
        if (!heroContent) return;
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          heroContent.style.transform = `translateY(${scrollY * 0.12}px)`;
          heroContent.style.opacity = String(Math.max(1 - scrollY / 700, 0));
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
     Smooth-scroll for in-page anchors (with header offset)
  ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (targetId.length < 2) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      const offset = window.innerWidth > 860 ? 76 : 0;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  /* ------------------------------------------------------------------
     Services rows: keyboard-friendly expand toggle for touch devices
  ------------------------------------------------------------------ */
  const serviceRows = document.querySelectorAll(".service-row");
  serviceRows.forEach((row) => {
    row.setAttribute("tabindex", "0");
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        row.classList.toggle("is-active");
      }
    });
  });

  /* ------------------------------------------------------------------
     Projects: keyboard focus parity with hover state
  ------------------------------------------------------------------ */
  const projectCards = document.querySelectorAll(".project");
  projectCards.forEach((card) => {
    card.setAttribute("tabindex", "0");
  });
})();