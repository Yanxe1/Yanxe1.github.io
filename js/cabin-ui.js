(() => {
  const githubPath = "M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.15 3.05-1.15.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.01 0 4.29-2.62 5.23-5.11 5.51.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z";

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function link(href, text, className = "cabin-text-link", external = false) {
    const anchor = element("a", className, text);
    anchor.href = href;
    if (external) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
    return anchor;
  }

  function create(root, config, handlers = {}) {
    const scene = root.querySelector(".cabin-scene");
    const hints = root.querySelector(".cabin-hints");
    if (!scene || !hints) throw new Error("The cabin experience is missing its scene or controls.");

    const hud = element("div", "cabin-hud");
    hud.setAttribute("aria-label", "Journey progress");
    const progressTrack = element("div", "cabin-progress");
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Walk progress");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressTrack.setAttribute("aria-valuenow", "0");
    const progressFill = element("span", "cabin-progress-fill");
    progressTrack.append(progressFill);
    const factsCounter = element("p", "cabin-facts-counter", "Facts found: 0 / 5");
    factsCounter.setAttribute("aria-live", "polite");
    hud.append(progressTrack, factsCounter);

    const panel = element("section", "cabin-info-panel");
    panel.setAttribute("aria-label", "Journey information");
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-hidden", "true");
    const panelContent = element("div", "cabin-info-content");
    panel.append(panelContent);
    const finishSign = element("p", "cabin-finish-sign", config.content.finish);
    finishSign.hidden = true;
    finishSign.setAttribute("aria-hidden", "true");
    const wallSign = element("p", "cabin-wall-sign", "About me");
    wallSign.hidden = true;
    wallSign.setAttribute("aria-hidden", "true");
    scene.append(hud, panel, wallSign, finishSign);

    const actions = element("div", "cabin-actions");
    const skipButton = element("button", "cabin-skip-button", "Skip the walk");
    skipButton.type = "button";
    actions.append(skipButton);
    hints.after(actions);

    const plainList = element("div", "cabin-plain-list");
    plainList.hidden = true;
    root.append(plainList);

    const foundFacts = new Set();
    let activeStation = null;
    let revealFrame = 0;

    function addLine(parent, text, className = "cabin-copy-line") {
      const line = element("p", className, text);
      line.style.setProperty("--line-index", String(parent.children.length));
      parent.append(line);
      return line;
    }

    function addHeading(parent, text, level = 3) {
      const heading = element(`h${level}`, "cabin-panel-heading", text);
      heading.style.setProperty("--line-index", String(parent.children.length));
      parent.append(heading);
      return heading;
    }

    function addGithub(parent) {
      const anchor = link(config.content.githubLink, "", "cabin-github-link", true);
      anchor.setAttribute("aria-label", "GitHub repository");
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", githubPath);
      icon.append(path);
      anchor.append(icon, element("span", "", "GitHub"));
      parent.append(anchor);
      return anchor;
    }

    function addProjectCards(parent, compact = false) {
      const cards = element("div", compact ? "cabin-project-list is-compact" : "cabin-project-list");
      config.content.projects.forEach((project, index) => {
        const card = element("article", "cabin-project-card");
        card.style.setProperty("--line-index", String(index));
        const image = element("img", "cabin-project-image");
        image.src = project.image;
        image.alt = project.alt;
        image.loading = "lazy";
        image.decoding = "async";
        const copy = element("div", "cabin-project-copy");
        addHeading(copy, project.title, 4);
        addLine(copy, project.description);
        copy.append(link(project.video, "Watch video", "cabin-text-link", true));
        card.append(image, copy);
        cards.append(card);
      });
      parent.append(cards);
      parent.append(link(config.content.projectsLink, "Projects", "cabin-text-link"));
    }

    function renderFactList(parent) {
      const list = element("ul", "cabin-revealed-facts");
      config.content.facts.forEach((fact, index) => {
        if (!foundFacts.has(index)) return;
        const line = element("li", "cabin-copy-line", fact);
        line.style.setProperty("--line-index", String(index));
        list.append(line);
        requestAnimationFrame(() => line.classList.add("is-revealed"));
      });
      parent.append(list);
    }

    function buildStation(station) {
      panelContent.replaceChildren();
      if (!station) return;

      if (station.id === "about") {
        addHeading(panelContent, station.title, 3);
        addLine(panelContent, config.content.introHeading);
        addLine(panelContent, config.content.intro);
        addHeading(panelContent, "Education", 4);
        addLine(panelContent, config.content.education);
        addHeading(panelContent, "Background", 4);
        addLine(panelContent, config.content.background);
      } else if (station.id === "hobbies") {
        addHeading(panelContent, station.title, 3);
        const activities = element("div", "cabin-activity-list");
        addHeading(activities, "Sports", 4);
        addLine(activities, config.content.sports);
        addHeading(activities, "Hobbies", 4);
        addLine(activities, config.content.hobbies);
        panelContent.append(activities);
      } else if (station.id === "projects") {
        addHeading(panelContent, station.title, 3);
        addProjectCards(panelContent, true);
      } else if (station.id === "facts") {
        addHeading(panelContent, station.title, 3);
        const objects = element("div", "cabin-fact-objects");
        config.content.facts.forEach((fact, index) => {
          const button = element("button", `cabin-fact-object fact-object-${index + 1}`);
          button.type = "button";
          button.setAttribute("aria-label", fact);
          button.setAttribute("aria-pressed", String(foundFacts.has(index)));
          button.addEventListener("click", () => discoverFact(index));
          objects.append(button);
        });
        panelContent.append(objects);
        renderFactList(panelContent);
      } else if (station.id === "finish") {
        addHeading(panelContent, config.content.finish, 3);
        addGithub(panelContent);
        const replay = element("button", "cabin-replay-button", "Walk again");
        replay.type = "button";
        replay.addEventListener("click", () => handlers.onReplay?.());
        panelContent.append(replay);
      }
    }

    function setStation(station) {
      const nextId = station ? station.id : null;
      if (nextId === activeStation) return;
      activeStation = nextId;
      finishSign.hidden = nextId !== "finish";
      wallSign.hidden = nextId !== "about";
      panel.classList.remove("is-visible");
      panel.setAttribute("aria-hidden", "true");
      if (revealFrame) cancelAnimationFrame(revealFrame);
      if (!station) {
        panelContent.replaceChildren();
        return;
      }
      buildStation(station);
      panel.setAttribute("aria-hidden", "false");
      revealFrame = requestAnimationFrame(() => {
        panel.classList.add("is-visible");
      });
    }

    function discoverFact(index) {
      if (index < 0 || index >= config.content.facts.length || foundFacts.has(index)) return;
      foundFacts.add(index);
      factsCounter.textContent = `Facts found: ${foundFacts.size} / ${config.content.facts.length}`;
      if (activeStation === "facts") {
        const current = config.interior.stations.find((station) => station.id === "facts");
        buildStation(current);
        panel.setAttribute("aria-hidden", "false");
        panel.classList.add("is-visible");
      }
    }

    function update(progress, station) {
      const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);
      progressFill.style.transform = `scaleX(${percent / 100})`;
      progressTrack.setAttribute("aria-valuenow", String(percent));
      setStation(station);
    }

    function buildPlainList(reduced = false) {
      plainList.replaceChildren();
      addHeading(plainList, "About me", 3);
      addLine(plainList, config.content.introHeading);
      addLine(plainList, config.content.intro);
      addHeading(plainList, "Education", 4);
      addLine(plainList, config.content.education);
      addHeading(plainList, "Background", 4);
      addLine(plainList, config.content.background);
      addHeading(plainList, "Hobbies", 3);
      addHeading(plainList, "Sports", 4);
      addLine(plainList, config.content.sports);
      addHeading(plainList, "Hobbies", 4);
      addLine(plainList, config.content.hobbies);
      addHeading(plainList, "Projects", 3);
      addProjectCards(plainList);
      addHeading(plainList, "Facts about me", 3);
      const facts = element("ul", "cabin-plain-facts");
      config.content.facts.forEach((fact) => facts.append(element("li", "", fact)));
      plainList.append(facts);
      addHeading(plainList, config.content.finish, 3);
      addGithub(plainList);
      if (!reduced) {
        const replay = element("button", "cabin-replay-button", "Walk again");
        replay.type = "button";
        replay.addEventListener("click", () => handlers.onReplay?.());
        plainList.append(replay);
      }
    }

    function showList(reduced = false) {
      activeStation = null;
      panel.classList.remove("is-visible");
      panel.setAttribute("aria-hidden", "true");
      panelContent.replaceChildren();
      scene.hidden = true;
      hints.hidden = true;
      actions.hidden = reduced;
      skipButton.hidden = true;
      buildPlainList(reduced);
      plainList.hidden = false;
      root.classList.add("is-list-mode");
      if (handlers.onSkip) handlers.onSkip();
    }

    function reset() {
      foundFacts.clear();
      factsCounter.textContent = "Facts found: 0 / 5";
      activeStation = null;
      panelContent.replaceChildren();
      panel.classList.remove("is-visible");
      panel.setAttribute("aria-hidden", "true");
      finishSign.hidden = true;
      wallSign.hidden = true;
      plainList.replaceChildren();
      plainList.hidden = true;
      scene.hidden = false;
      hints.hidden = false;
      actions.hidden = false;
      skipButton.hidden = false;
      root.classList.remove("is-list-mode");
      update(0, null);
    }

    function setStarted() {
      hints.hidden = true;
    }

    skipButton.addEventListener("click", () => showList(false));

    return {
      update,
      discoverFact,
      showList,
      reset,
      setStarted,
      get foundCount() {
        return foundFacts.size;
      },
      destroy() {
        if (revealFrame) cancelAnimationFrame(revealFrame);
        hud.remove();
        panel.remove();
        wallSign.remove();
        finishSign.remove();
        actions.remove();
        plainList.remove();
      },
    };
  }

  window.CABIN_UI = { create };
})();
