(() => {
  // Reveal each target once and batch scroll-driven updates into one animation frame.
  const progressBar = document.querySelector(".winter-scroll-progress span");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observed = new Set();
  let scrollFrame = 0;
  let revealObserver;

  function wrapHeadingWords(heading) {
    let wordIndex = 0;

    const wrapText = (parent) => {
      [...parent.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.match(/\s+|\S+/g) || [];
          const fragment = document.createDocumentFragment();

          parts.forEach((part) => {
            if (/^\s+$/.test(part)) {
              fragment.append(document.createTextNode(part));
              return;
            }

            const word = document.createElement("span");
            word.className = "winter-reveal-word";
            word.style.setProperty("--winter-word-delay", `${wordIndex * 75}ms`);
            word.textContent = part;
            wordIndex += 1;
            fragment.append(word);
          });

          node.replaceWith(fragment);
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
          wrapText(node);
        }
      });
    };

    wrapText(heading);
  }

  function addReveal(element, direction, index) {
    if (observed.has(element)) return;
    observed.add(element);
    element.classList.add("winter-reveal");
    element.dataset.winterDirection = direction;
    element.style.setProperty("--winter-reveal-delay", `${(index % 4) * 70}ms`);
    revealObserver.observe(element);
  }

  function updateScrollDecorations() {
    scrollFrame = 0;
    const root = document.documentElement;
    const scrollableHeight = root.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? Math.min(window.scrollY / scrollableHeight, 1) : 0;

    if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
    if (!reducedMotion) {
      root.style.setProperty("--winter-sky-offset", `${Math.min(window.scrollY * 0.025, 34)}px`);
    }
  }

  function scheduleScrollUpdate() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateScrollDecorations);
  }

  if (!reducedMotion && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -28px 0px" });

    document.querySelectorAll("main section").forEach((section, index) => {
      addReveal(section, index % 2 ? "right" : "bottom", index);
    });

    document.querySelectorAll("main h1:not(.hero-heading), main h2").forEach((heading, index) => {
      wrapHeadingWords(heading);
      addReveal(heading, index % 2 ? "right" : "left", index);
    });

    document.querySelectorAll("main p").forEach((paragraph, index) => {
      addReveal(paragraph, index % 2 ? "right" : "bottom", index);
    });

    document.querySelectorAll(".about-card, .circuit-game, .project-card").forEach((card, index) => {
      addReveal(card, "bottom", index);
    });

    document.querySelectorAll("main .button, main .text-link").forEach((button, index) => {
      addReveal(button, index % 2 ? "left" : "top", index);
    });
  }

  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("winter-tab-hidden", document.hidden);
  });
  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("resize", scheduleScrollUpdate, { passive: true });
  scheduleScrollUpdate();
})();
