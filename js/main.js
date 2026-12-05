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

const questMap = document.querySelector(".quest-map");

if (questMap) {
  const questNodes = [...questMap.querySelectorAll(".quest-node")];
  const discoveredCount = questMap.querySelector("[data-discovered-count]");
  const infoCard = questMap.querySelector("#quest-info");
  const infoTitle = questMap.querySelector("[data-quest-info-title]");
  const infoCopy = questMap.querySelector("[data-quest-info-copy]");
  const projectLink = questMap.querySelector("[data-project-link]");
  const completionMessage = questMap.querySelector("[data-quest-complete]");
  let discovered = 0;

  questNodes.forEach((node) => {
    node.addEventListener("click", () => {
      // Reopening a discovered location should not increase the counter.
      if (node.getAttribute("aria-pressed") !== "true") {
        node.setAttribute("aria-pressed", "true");
        node.classList.add("is-discovered");
        node.querySelector(".quest-node-icon").textContent = "✦";
        node.querySelector(".quest-node-status").textContent = "Discovered";
        discovered += 1;
        discoveredCount.textContent = `${discovered} / ${questNodes.length}`;
      }

      questNodes.forEach((questNode) => {
        questNode.setAttribute("aria-expanded", String(questNode === node));
      });
      infoTitle.textContent = node.dataset.questTitle;
      infoCopy.textContent = node.dataset.questInfo;
      projectLink.hidden = !node.hasAttribute("data-show-project-link");
      infoCard.hidden = false;
      completionMessage.hidden = discovered !== questNodes.length;
    });
  });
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
