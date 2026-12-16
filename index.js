(function () {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Theme (light/dark), persisted and defaulting to the OS preference
  const savedTheme = localStorage.getItem("theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  root.dataset.theme = savedTheme || (systemDark.matches ? "dark" : "light");

  function init() {
    const nav = document.getElementById("top-menu-bar");
    const heading = document.querySelector("h1");
    const aboutHeading = document.querySelector("h2");
    const aboutText = aboutHeading && aboutHeading.nextElementSibling;

    buildLayout(nav, heading, aboutHeading, aboutText);
    buildChips();
    buildThemeToggle(nav);
    buildProgressBar();
    buildToolbars();
    setupScrollSpy(nav);
    setupReveal();
    setupSmoothHome(nav);
    setupBackToTop();
  }

  // Sticky nav on top, hero section, and a centred content column
  function buildLayout(nav, heading, aboutHeading, aboutText) {
    const intro = heading.parentElement;
    const main = document.createElement("main");
    main.className = "container";

    const hero = document.createElement("header");
    hero.className = "hero";
    hero.id = "top";

    const [name, role] = heading.textContent.split(" - ");
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2);

    const title = document.createElement("div");
    title.className = "hero-text";
    heading.textContent = name;
    const subtitle = document.createElement("p");
    subtitle.className = "subtitle";
    subtitle.textContent = role || "";
    aboutHeading.classList.add("hero-about-title");
    aboutText.classList.add("hero-about");
    title.append(heading, subtitle, aboutHeading, aboutText);
    hero.append(avatar, title);

    const sections = Array.from(
      document.body.querySelectorAll(":scope > div[id]")
    );
    document.body.prepend(nav);
    main.append(hero, ...sections);
    nav.after(main);
    intro.remove();
    sections.forEach((s) => s.classList.add("section", "reveal"));
    hero.classList.add("reveal");
  }

  // Turn short list items (tools, languages, skills) into chips
  function buildChips() {
    document.querySelectorAll("main ul").forEach((ul) => {
      const items = Array.from(ul.children);
      if (items.length && items.every((li) => li.textContent.length <= 32)) {
        ul.classList.add("chips");
      }
    });
  }

  function buildThemeToggle(nav) {
    const btn = document.createElement("button");
    btn.className = "theme-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Toggle dark mode");
    const render = () => {
      btn.textContent = root.dataset.theme === "dark" ? "☀️" : "🌙";
    };
    btn.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("theme", root.dataset.theme);
      render();
    });
    render();
    const li = document.createElement("li");
    li.append(btn);
    nav.append(li);
  }

  function buildProgressBar() {
    const bar = document.createElement("div");
    bar.className = "progress";
    document.body.prepend(bar);
    const update = () => {
      const max = root.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  // Expand all / collapse all for each section with collapsible items
  function buildToolbars() {
    document.querySelectorAll("main .section").forEach((section) => {
      const items = section.querySelectorAll("details");
      if (items.length < 2) return;
      const bar = document.createElement("div");
      bar.className = "toolbar";
      [
        ["Expand all", true],
        ["Collapse all", false],
      ].forEach(([label, open]) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", () =>
          items.forEach((d) => (d.open = open))
        );
        bar.append(b);
      });
      section.querySelector("h2").after(bar);
    });

    // Open the first experience entry so the page doesn't look empty
    const first = document.querySelector("#experience details");
    if (first) first.open = true;
  }

  // Highlight the nav link of the section currently in view
  function setupScrollSpy(nav) {
    const links = Array.from(nav.querySelectorAll("a[href^='#']"));
    const map = new Map();
    links.forEach((a) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (target) map.set(target, a);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            links.forEach((l) => l.classList.remove("active"));
            map.get(e.target).classList.add("active");
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    map.forEach((_, section) => observer.observe(section));
  }

  // Fade sections in as they scroll into view
  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((el) => observer.observe(el));
  }

  // "Home" scrolls to the top instead of reloading the page
  function setupSmoothHome(nav) {
    const home = nav.querySelector("a[href='index.html']");
    if (home) home.setAttribute("href", "#top");
  }

  function setupBackToTop() {
    const btn = document.createElement("button");
    btn.className = "back-to-top";
    btn.type = "button";
    btn.setAttribute("aria-label", "Back to top");
    btn.textContent = "↑";
    btn.addEventListener("click", () =>
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      })
    );
    document.body.append(btn);
    window.addEventListener(
      "scroll",
      () => btn.classList.toggle("show", window.scrollY > 500),
      { passive: true }
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
