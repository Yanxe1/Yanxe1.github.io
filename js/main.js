const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    navigation.classList.toggle("is-open", !isExpanded);
  });
}

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = String(new Date().getFullYear());
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const homeHeading = document.querySelector(".hero h1");

if (homeHeading && !prefersReducedMotion) {
  let typingDelay = 0;
  let resizeFrame;

  const reserveHeadingHeight = () => {
    homeHeading.style.minHeight = "0";
    homeHeading.style.minHeight = `${homeHeading.getBoundingClientRect().height}px`;
  };

  reserveHeadingHeight();
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(reserveHeadingHeight);
  }, { passive: true });

  // Wrap existing words without changing the heading's text or inline styling.
  const animateWords = (parent) => {
    [...parent.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        const parts = child.textContent.match(/\s+|\S+/g) || [];

        parts.forEach((part) => {
          if (/^\s+$/.test(part)) {
            fragment.append(document.createTextNode(part));
            return;
          }

          const word = document.createElement("span");
          const wordLength = [...part].length;
          word.className = "typing-word";
          word.style.setProperty("--word-length", wordLength);
          word.style.setProperty("--typing-delay", `${typingDelay}ms`);
          word.textContent = part;
          fragment.append(word);
          typingDelay += Math.max(wordLength * 42, 110);
        });

        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        animateWords(child);
      }
    });
  };

  homeHeading.classList.add("typing-heading");
  animateWords(homeHeading);
}

const revealTargets = document.querySelectorAll(".site-header, main section, .project-card, .site-footer");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  // Reveal each section once as it enters the viewport.
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });

  revealTargets.forEach((element) => {
    element.classList.add("scroll-reveal");
    revealObserver.observe(element);
  });
}
