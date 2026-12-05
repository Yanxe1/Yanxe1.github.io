(() => {
  // Store each toggle independently so visitors can keep only the seasonal effects they want.
  const body = document.body;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const settings = { snow: true, lights: true, sparkles: true };
  const toggles = [...document.querySelectorAll("[data-winter-toggle]")];
  const preferencePrefix = "winter-mode-";

  function readPreference(name) {
    try {
      const saved = window.localStorage.getItem(`${preferencePrefix}${name}`);
      return saved === null ? true : saved === "true";
    } catch (error) {
      console.warn("Winter mode preference could not be read.", error);
      return true;
    }
  }

  function savePreference(name, enabled) {
    try {
      window.localStorage.setItem(`${preferencePrefix}${name}`, String(enabled));
    } catch (error) {
      console.warn("Winter mode preference could not be saved.", error);
    }
  }

  function applySetting(name, enabled, persist = false) {
    settings[name] = enabled;
    body.classList.toggle(`winter-${name}-off`, !enabled);
    const toggle = document.querySelector(`[data-winter-toggle="${name}"]`);
    if (toggle) toggle.checked = enabled;
    if (persist) savePreference(name, enabled);
  }

  Object.keys(settings).forEach((name) => applySetting(name, readPreference(name)));
  toggles.forEach((toggle) => {
    toggle.addEventListener("change", () => {
      applySetting(toggle.dataset.winterToggle, toggle.checked, true);
    });
  });

  function sparkleOrnament(ornament) {
    if (!settings.sparkles || reducedMotion) return;
    ornament.classList.remove("is-sparkling");
    void ornament.getBoundingClientRect();
    ornament.classList.add("is-sparkling");
    window.setTimeout(() => ornament.classList.remove("is-sparkling"), 700);
  }

  document.querySelectorAll("[data-winter-ornament]").forEach((ornament) => {
    ornament.addEventListener("click", () => sparkleOrnament(ornament));
    ornament.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      sparkleOrnament(ornament);
    });
  });

  function addCursorSparkle(event) {
    if (!settings.sparkles || reducedMotion || event.pointerType !== "mouse" || document.hidden) return;
    if (event.target instanceof Element && event.target.closest("a, button, input, label, summary, p, h1, h2, h3")) return;

    const sparkle = document.createElement("span");
    sparkle.className = "winter-cursor-sparkle";
    sparkle.style.left = `${event.clientX + 8}px`;
    sparkle.style.top = `${event.clientY + 8}px`;
    body.append(sparkle);
    window.setTimeout(() => sparkle.remove(), 760);
  }

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let lastSparkleTime = 0;
    document.addEventListener("pointermove", (event) => {
      if (event.timeStamp - lastSparkleTime < 90) return;
      lastSparkleTime = event.timeStamp;
      addCursorSparkle(event);
    }, { passive: true });
  }

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty("--winter-tilt-x", `${-y * 2.4}deg`);
        card.style.setProperty("--winter-tilt-y", `${x * 2.4}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--winter-tilt-x");
        card.style.removeProperty("--winter-tilt-y");
      });
    });
  }

  function playNewYearBurst() {
    if (reducedMotion || !settings.sparkles) return;
    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem("winter-new-year-played") === "true";
      if (!alreadyPlayed) window.sessionStorage.setItem("winter-new-year-played", "true");
    } catch (error) {
      console.warn("Winter celebration state could not be stored for this visit.", error);
    }
    if (alreadyPlayed) return;

    const celebration = document.querySelector("[data-winter-celebration]");
    if (!celebration) return;
    celebration.replaceChildren(document.createTextNode("Happy New Year!"));
    celebration.hidden = false;

    const colors = ["#f1ce7b", "#9edcf2", "#df7478", "#91d19c"];
    for (let index = 0; index < 24; index += 1) {
      const piece = document.createElement("span");
      piece.className = "winter-confetti-piece";
      piece.style.setProperty("--confetti-x", `${4 + Math.random() * 92}%`);
      piece.style.setProperty("--confetti-color", colors[index % colors.length]);
      piece.style.setProperty("--confetti-delay", `${Math.random() * 180}ms`);
      celebration.append(piece);
    }

    window.setTimeout(() => {
      celebration.hidden = true;
      celebration.replaceChildren();
    }, 2300);
  }

  playNewYearBurst();
})();
