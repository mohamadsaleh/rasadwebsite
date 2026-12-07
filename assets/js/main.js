/* ==========================================================================
   Rasad Pouyan Sharif — Site interactions
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Theme ---------- */
  const themeRoot = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeButtons = document.querySelectorAll(".theme-toggle");
  const isLightTheme = () => themeRoot.getAttribute("data-theme") === "light";

  const syncThemeUI = () => {
    const light = isLightTheme();
    if (themeMeta) {
      themeMeta.setAttribute("content", light ? "#f3f7fb" : "#060a12");
    }
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(light));
      button.setAttribute(
        "aria-label",
        light ? "تغییر به پوسته تاریک" : "تغییر به پوسته روشن"
      );
      button.setAttribute(
        "title",
        light ? "تغییر به پوسته تاریک" : "تغییر به پوسته روشن"
      );
    });
  };

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = isLightTheme() ? "dark" : "light";
      themeRoot.setAttribute("data-theme", nextTheme);
      try {
        localStorage.setItem("rps-theme", nextTheme);
      } catch (error) {
        /* Storage may be unavailable in private mode. */
      }
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("theme")) {
          url.searchParams.delete("theme");
          window.history.replaceState({}, "", url);
        }
      } catch (error) {
        /* URL API unavailable; preference still applies for this page. */
      }
      syncThemeUI();
    });
  });

  syncThemeUI();

  /* ---------- Header ---------- */
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".header-nav");

  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (menuToggle && nav) {
    const setMenu = (open) => {
      menuToggle.classList.toggle("is-open", open);
      nav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    };

    menuToggle.addEventListener("click", () => {
      setMenu(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
        setMenu(false);
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Reading progress (article pages) ---------- */
  const progress = document.querySelector(".reading-progress");
  if (progress) {
    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }
})();
