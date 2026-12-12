(() => {
  const githubPath = "M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.15 3.05-1.15.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.01 0 4.29-2.62 5.23-5.11 5.51.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z";

  const illustrations = [
    `<defs>
      <linearGradient id="mug-body" x1="30" y1="55" x2="95" y2="120" gradientUnits="userSpaceOnUse"><stop stop-color="#34373b"/><stop offset=".42" stop-color="#090b0e"/><stop offset="1" stop-color="#1b1e22"/></linearGradient>
      <linearGradient id="mug-rim" x1="38" y1="52" x2="94" y2="57" gradientUnits="userSpaceOnUse"><stop stop-color="#85898b"/><stop offset=".5" stop-color="#202328"/><stop offset="1" stop-color="#090a0d"/></linearGradient>
      <filter id="mug-shadow" x="15" y="46" width="130" height="100" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="76" cy="127" rx="50" ry="7" fill="#100f0e" opacity=".48" filter="url(#mug-shadow)"/>
    <path d="M92 66h13c21 0 23 34 1 37H94" fill="none" stroke="#1b1e22" stroke-width="12"/>
    <path d="M92 66h13c21 0 23 34 1 37H94" fill="none" stroke="#55595d" stroke-width="3"/>
    <path d="M34 59h62l-5 56c-.7 9-7 14-16 14H55c-9 0-15-5-16-14z" fill="url(#mug-body)" stroke="#85898b" stroke-width="2"/>
    <ellipse cx="65" cy="59" rx="31" ry="7" fill="url(#mug-rim)" stroke="#a9a9a2" stroke-width="1.5"/>
    <ellipse cx="65" cy="59" rx="24" ry="4" fill="#3e2d25"/>
    <path d="M48 72c-4 12-4 26-2 34" fill="none" stroke="#aeb4b6" stroke-opacity=".52" stroke-width="3" stroke-linecap="round"/>
    <path d="M53 45c-5-8 7-10 2-20m14 20c-5-8 7-10 2-20" fill="none" stroke="#fff1d3" stroke-opacity=".75" stroke-width="2.5" stroke-linecap="round"/>`,
    `<defs>
      <linearGradient id="sushi-plate" x1="0" y1="68" x2="0" y2="126" gradientUnits="userSpaceOnUse"><stop stop-color="#fffdf3"/><stop offset="1" stop-color="#a9b5b4"/></linearGradient>
      <linearGradient id="salmon" x1="39" y1="54" x2="102" y2="94" gradientUnits="userSpaceOnUse"><stop stop-color="#ffc2a3"/><stop offset=".5" stop-color="#ef826d"/><stop offset="1" stop-color="#bd4f4d"/></linearGradient>
      <filter id="sushi-shadow" x="15" y="95" width="140" height="36" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="82" cy="119" rx="65" ry="10" fill="#1b1714" opacity=".4" filter="url(#sushi-shadow)"/>
    <ellipse cx="82" cy="103" rx="67" ry="22" fill="url(#sushi-plate)" stroke="#fffdf3" stroke-width="3"/>
    <ellipse cx="82" cy="100" rx="55" ry="14" fill="none" stroke="#879493" stroke-opacity=".48" stroke-width="2"/>
    <g transform="rotate(-8 61 78)">
      <rect x="34" y="62" width="58" height="30" rx="14" fill="#f3eee1" stroke="#c8c0ad" stroke-width="2"/>
      <g fill="#fffdf7" opacity=".8"><ellipse cx="43" cy="85" rx="1.5" ry="1"/><ellipse cx="51" cy="88" rx="1.4" ry="1"/><ellipse cx="61" cy="86" rx="1.5" ry="1"/><ellipse cx="71" cy="89" rx="1.4" ry="1"/><ellipse cx="81" cy="85" rx="1.5" ry="1"/></g>
      <path d="M35 69c13-14 40-12 57 1l-5 13c-16-9-33-10-53 0z" fill="url(#salmon)" stroke="#ffe0bf" stroke-width="2"/>
      <path d="M44 69l36 8m-31-13 37 9" stroke="#ffd4b4" stroke-opacity=".7" stroke-width="2"/>
    </g>
    <g transform="translate(106 64)">
      <circle cx="18" cy="19" r="20" fill="#f4eee0" stroke="#cec5b1" stroke-width="2"/>
      <circle cx="18" cy="19" r="13" fill="#161c1b"/>
      <circle cx="18" cy="19" r="7" fill="#fffdf4"/>
      <circle cx="18" cy="19" r="3" fill="#ef997b"/>
    </g>
    <path d="M22 46l69 38m-62-44 68 39" stroke="#a87950" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M130 94c7-8 16-6 19 1-4 8-12 11-19 6z" fill="#79a85c" stroke="#d4e4ae" stroke-width="1.5"/>`,
    `<defs>
      <linearGradient id="wand-wood" x1="40" y1="112" x2="145" y2="35" gradientUnits="userSpaceOnUse"><stop stop-color="#573c2b"/><stop offset=".42" stop-color="#c08b58"/><stop offset=".7" stop-color="#795135"/><stop offset="1" stop-color="#e0b56d"/></linearGradient>
      <radialGradient id="wand-spark"><stop stop-color="#fff7c0"/><stop offset=".35" stop-color="#ffe17a"/><stop offset="1" stop-color="#ffbf4a" stop-opacity="0"/></radialGradient>
      <filter id="wand-glow" x="104" y="4" width="96" height="96" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="7"/></filter>
    </defs>
    <ellipse cx="91" cy="124" rx="54" ry="7" fill="#1a1512" opacity=".4"/>
    <circle cx="151" cy="48" r="34" fill="url(#wand-spark)" filter="url(#wand-glow)"/>
    <path d="M38 115Q76 86 137 44" fill="none" stroke="#4d3426" stroke-width="12" stroke-linecap="round"/>
    <path d="M38 115Q76 86 137 44" fill="none" stroke="url(#wand-wood)" stroke-width="7" stroke-linecap="round"/>
    <path d="M52 105l14-10m4-2 10-8" stroke="#e1bd83" stroke-opacity=".68" stroke-width="2" stroke-linecap="round"/>
    <path d="M151 20l4 15 15 4-15 4-4 15-4-15-15-4 15-4z" fill="#fff4b1"/>
    <circle cx="119" cy="29" r="3" fill="#fff5c3"/><circle cx="177" cy="78" r="3" fill="#ffe89a"/>
    <path d="M128 79l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM181 27l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe7a0"/>`,
    `<defs>
      <linearGradient id="headband" x1="45" y1="20" x2="145" y2="91" gradientUnits="userSpaceOnUse"><stop stop-color="#697179"/><stop offset=".42" stop-color="#171c21"/><stop offset="1" stop-color="#41474e"/></linearGradient>
      <linearGradient id="earcup" x1="42" y1="79" x2="83" y2="126" gradientUnits="userSpaceOnUse"><stop stop-color="#626a70"/><stop offset=".45" stop-color="#171b20"/><stop offset="1" stop-color="#07090c"/></linearGradient>
      <filter id="headphone-shadow" x="17" y="36" width="162" height="108" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="97" cy="130" rx="67" ry="8" fill="#111315" opacity=".45" filter="url(#headphone-shadow)"/>
    <path d="M43 91V73c0-34 22-54 54-54s54 20 54 54v18" fill="none" stroke="#0c1014" stroke-width="17" stroke-linecap="round"/>
    <path d="M43 91V73c0-34 22-54 54-54s54 20 54 54v18" fill="none" stroke="url(#headband)" stroke-width="12" stroke-linecap="round"/>
    <rect x="27" y="70" width="39" height="58" rx="16" fill="url(#earcup)" stroke="#798087" stroke-width="3"/>
    <rect x="128" y="70" width="39" height="58" rx="16" fill="url(#earcup)" stroke="#798087" stroke-width="3"/>
    <rect x="38" y="82" width="18" height="34" rx="9" fill="#090d11" stroke="#373e44" stroke-width="2"/>
    <rect x="139" y="82" width="18" height="34" rx="9" fill="#090d11" stroke="#373e44" stroke-width="2"/>
    <path d="M177 36v22m-8-13 8-9 8 9" fill="none" stroke="#f4d58e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 45v18m-6-11 6-7 6 7" fill="none" stroke="#a7d6d1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="180" cy="81" r="3" fill="#f4d58e"/><circle cx="18" cy="80" r="2.5" fill="#a7d6d1"/>`,
    `<defs>
      <linearGradient id="cube-top" x1="67" y1="26" x2="127" y2="61" gradientUnits="userSpaceOnUse"><stop stop-color="#fff1b1"/><stop offset="1" stop-color="#d89a39"/></linearGradient>
      <linearGradient id="cube-left" x1="47" y1="57" x2="91" y2="129" gradientUnits="userSpaceOnUse"><stop stop-color="#f16b55"/><stop offset="1" stop-color="#a92e34"/></linearGradient>
      <linearGradient id="cube-right" x1="105" y1="55" x2="151" y2="121" gradientUnits="userSpaceOnUse"><stop stop-color="#73c9df"/><stop offset="1" stop-color="#287397"/></linearGradient>
      <filter id="cube-shadow" x="28" y="103" width="145" height="43" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="99" cy="129" rx="63" ry="11" fill="#171513" opacity=".43" filter="url(#cube-shadow)"/>
    <g class="cabin-cube-flip">
      <path d="M49 51 98 24l57 31-52 31z" fill="url(#cube-top)" stroke="#20252a" stroke-width="4" stroke-linejoin="round"/>
      <path d="m49 51 54 35v53l-54-37z" fill="url(#cube-left)" stroke="#20252a" stroke-width="4" stroke-linejoin="round"/>
      <path d="m103 86 52-31v51l-52 33z" fill="url(#cube-right)" stroke="#20252a" stroke-width="4" stroke-linejoin="round"/>
      <path d="m66 42 54 31m-36-42 54 31M67 63v27m18-15v29m18-17v30m18-44v29m18-40v29" fill="none" stroke="#20252a" stroke-width="3"/>
      <path d="m49 68 54 35m0-17 52-31M49 85l54 35m0-17 52-31" fill="none" stroke="#20252a" stroke-width="3"/>
      <path d="m81 68 14-8v13l-14 8zm37-1 14-8v13l-14 8zM67 82l14 9v14l-14-9zm70-14 13-8v14l-13 8z" fill="#f1e8d1"/>
    </g>`,
  ];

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
    const motion = window.CABIN_MOTION;
    const scene = root.querySelector(".cabin-scene");
    const controls = root.querySelector("[data-cabin-controls]");
    if (!motion || !scene || !controls) {
      throw new Error("The cabin experience is missing its motion utility, scene, or controls.");
    }

    const foundFacts = new Set();
    const controlButtons = [];
    const keyButtons = { left: [], right: [] };
    const progressTrack = element("div", "cabin-progress");
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", "Walk progress");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressTrack.setAttribute("aria-valuenow", "0");
    const progressFill = element("span", "cabin-progress-fill");
    progressTrack.append(progressFill);

    const factsCounter = element("p", "cabin-facts-counter");
    factsCounter.setAttribute("aria-live", "polite");
    const countLabel = document.createTextNode("Facts found: ");
    const countValue = element("span", "cabin-facts-count", "0");
    factsCounter.append(countLabel, countValue, document.createTextNode(` / ${config.content.facts.length}`));

    const hud = element("div", "cabin-hud");
    hud.setAttribute("aria-label", "Journey progress");
    hud.append(progressTrack, factsCounter);

    const dots = element("ol", "cabin-step-dots");
    dots.setAttribute("aria-label", "Walk steps");
    dots.hidden = true;
    config.interior.steps.forEach((step, index) => {
      const dot = element("li", "cabin-step-dot");
      dot.setAttribute("aria-label", `Step ${index + 1} of ${config.interior.steps.length}: ${step.title}`);
      dot.setAttribute("title", `Step ${index + 1} of ${config.interior.steps.length}: ${step.title}`);
      dots.append(dot);
    });

    const panel = element("div", "cabin-info-panel");
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Journey information");
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-hidden", "true");
    const resizePanel = () => {
      if (scene.clientHeight > 0) {
        panel.style.setProperty("--panel-max-height", `${Math.round(scene.clientHeight * 0.55)}px`);
      }
    };
    const panelResizeObserver = new ResizeObserver(resizePanel);
    panelResizeObserver.observe(scene);
    resizePanel();
    const panelContent = element("div", "cabin-info-content");
    panel.append(panelContent);

    const wallSign = element("div", "cabin-wall-sign is-hidden", "About me");
    wallSign.setAttribute("aria-hidden", "true");
    const finishSign = element("div", "cabin-finish-sign is-hidden", config.content.finish);
    finishSign.setAttribute("aria-hidden", "true");

    const gestureHint = element("div", "cabin-gesture-hint");
    gestureHint.setAttribute("aria-live", "polite");
    gestureHint.append(
      element("span", "cabin-gesture-icon", "☞ →"),
      element("span", "", "Drag or hold ▶ to walk ahead, ◀ to go back"),
    );
    gestureHint.firstElementChild.setAttribute("aria-hidden", "true");
    const touchControls = element("div", "cabin-touch-controls");
    touchControls.setAttribute("aria-label", "Touch walking controls");

    scene.append(hud, dots, panel, wallSign, finishSign, gestureHint, touchControls);

    let activeLayer = null;
    let activeStepId = null;
    let activeStepIndex = -1;
    let transitionTimeline = null;
    let projectTimeline = null;
    let listTimeline = null;
    let countAnimation = null;
    let controlSequence = 0;

    function addLine(parent, text, className = "cabin-step-line") {
      const line = element("p", className, text);
      line.style.setProperty("--line-index", String(parent.querySelectorAll(".cabin-step-line, .cabin-stage-line").length));
      parent.append(line);
      return line;
    }

    function addParagraphs(parent, paragraphs) {
      paragraphs.forEach((text, index) => {
        if (index > 0) {
          const divider = element("div", "cabin-panel-divider");
          divider.setAttribute("aria-hidden", "true");
          parent.append(divider);
        }
        addLine(parent, text);
      });
    }

    function addHeading(parent, text, level = 3, className = "cabin-step-line") {
      const heading = element(`h${level}`, className, text);
      heading.style.setProperty("--line-index", String(parent.querySelectorAll(".cabin-step-line, .cabin-stage-line").length));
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

    function makeControl(direction, touch = false) {
      const button = element(
        "button",
        `cabin-control-button ${touch ? "cabin-touch-button" : "cabin-desktop-button"} cabin-control-${direction}`,
      );
      button.type = "button";
      button.dataset.direction = direction;
      button.dataset.controlId = `cabin-control-${++controlSequence}`;
      const label = direction === "left" ? "Walk back" : "Walk ahead";
      button.setAttribute("aria-label", label);

      if (touch) {
        button.append(element("span", "cabin-touch-arrow", direction === "left" ? "◀" : "▶"));
      } else if (direction === "left") {
        const key = element("span", "cabin-keycap", "← A");
        key.setAttribute("aria-hidden", "true");
        button.append(key, element("span", "cabin-control-label", label));
        keyButtons.left.push(button);
      } else {
        button.append(element("span", "cabin-control-label", label));
        const key = element("span", "cabin-keycap", "D →");
        key.setAttribute("aria-hidden", "true");
        button.append(key);
        keyButtons.right.push(button);
      }

      let held = false;
      let heldAt = 0;
      let ignoreLostCapture = false;
      const press = (event) => {
        if (held || (event && event.button !== undefined && event.button !== 0)) return;
        if (handlers.onControlDown?.(direction, button.dataset.controlId) === false) return;
        held = true;
        heldAt = performance.now();
        button.classList.add("is-active");
        button.setAttribute("aria-pressed", "true");
        if (event) event.preventDefault();
      };
      const release = (event) => {
        if (!held) return;
        const shortPointerPress = event?.type === "pointerup" && performance.now() - heldAt < 180;
        held = false;
        button.classList.remove("is-active");
        button.setAttribute("aria-pressed", "false");
        handlers.onControlUp?.(button.dataset.controlId);
        if (shortPointerPress) {
          press();
          ignoreLostCapture = true;
          motion.timeline([{ at: 260, run: () => { release(); ignoreLostCapture = false; } }]);
        }
      };
      const releaseLostCapture = () => {
        if (ignoreLostCapture) {
          ignoreLostCapture = false;
          return;
        }
        release();
      };
      button.setAttribute("aria-pressed", "false");

      button.addEventListener("pointerdown", (event) => {
        press(event);
        if (held && button.setPointerCapture) button.setPointerCapture(event.pointerId);
      });
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", releaseLostCapture);
      button.addEventListener("click", (event) => {
        if (event.detail !== 0 || held) return;
        press();
        motion.timeline([{ at: 240, run: release }]);
      });

      const control = { button, direction, release };
      controlButtons.push(control);
      return button;
    }

    controls.replaceChildren(makeControl("left"), makeControl("right"));
    touchControls.append(makeControl("left", true), makeControl("right", true));

    const actions = element("div", "cabin-actions");
    const skipButton = element("button", "cabin-skip-button", "Skip the walk");
    skipButton.type = "button";
    actions.append(skipButton);
    controls.after(actions);

    const plainList = element("div", "cabin-plain-list");
    plainList.hidden = true;
    root.append(plainList);

    function makeIllustration(index) {
      const image = element("svg", `cabin-fact-illustration fact-illustration-${index + 1}`);
      image.setAttribute("viewBox", "0 0 200 150");
      image.setAttribute("role", "img");
      image.setAttribute("aria-label", config.content.facts[index]);
      image.setAttribute("focusable", "false");
      image.innerHTML = illustrations[index];
      return image;
    }

    function buildProjectStep(layer, projectIndex) {
      const project = config.content.projects[projectIndex];
      const figure = element("figure", "cabin-project-figure");
      const string = element("span", "cabin-project-string");
      string.setAttribute("aria-hidden", "true");
      const image = element("img", "cabin-project-stage-image");
      image.src = project.image;
      image.alt = project.alt;
      image.decoding = "async";
      figure.append(string, image);

      const copy = element("div", "cabin-project-stage-copy");
      addHeading(copy, project.title, 3, "cabin-stage-line");
      addLine(copy, project.description, "cabin-stage-line cabin-copy-line");
      const video = link(project.video, "Watch video", "cabin-project-watch", true);
      video.classList.add("is-waiting");
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;
      copy.append(video);
      let projectsLink = null;
      if (projectIndex === config.content.projects.length - 1) {
        projectsLink = link(config.content.projectsLink, "Projects", "cabin-projects-inline-link");
        projectsLink.setAttribute("aria-hidden", "true");
        projectsLink.tabIndex = -1;
        copy.append(projectsLink);
      }
      layer.append(figure, copy);
      return { copy, video, projectsLink };
    }

    function setSign(sign, visible) {
      sign.classList.toggle("is-hidden", !visible);
      sign.setAttribute("aria-hidden", String(!visible));
    }

    function buildStep(step, index) {
      const layer = element("div", "cabin-step-layer");
      layer.dataset.stepId = step.id;
      layer.dataset.stepIndex = String(index);
      layer.style.setProperty("--swing-start", index % 2 ? "1.2deg" : "-1.2deg");
      layer.style.setProperty("--swing-mid", index % 2 ? "-0.65deg" : "0.65deg");
      layer.setAttribute("aria-hidden", "true");

      if (step.kind === "about") {
        addHeading(layer, step.title);
        addParagraphs(layer, [
          config.content.introHeading,
          config.content.intro,
          config.content.background,
          config.content.hobbies,
        ]);
      } else if (step.kind === "education-sports") {
        addHeading(layer, step.title);
        addParagraphs(layer, [config.content.education, config.content.sports]);
      } else if (step.kind === "project") {
        layer.classList.add("cabin-project-step");
        return { layer, project: buildProjectStep(layer, step.projectIndex) };
      } else if (step.kind === "fact") {
        layer.classList.add("cabin-fact-step");
        addHeading(layer, step.title);
        const display = element("div", `cabin-fact-display fact-display-${step.factIndex + 1}`);
        display.append(makeIllustration(step.factIndex));
        addLine(display, config.content.facts[step.factIndex], "cabin-step-line cabin-copy-line");
        layer.append(display);
      } else if (step.kind === "finish") {
        layer.classList.add("cabin-finish-step");
        addHeading(layer, step.title);
        const actions = element("div", "cabin-finish-actions cabin-step-line");
        actions.style.setProperty("--line-index", "1");
        addGithub(actions);
        const replay = element("button", "cabin-replay-button", "Walk again");
        replay.type = "button";
        replay.addEventListener("click", () => handlers.onReplay?.());
        actions.append(replay);
        layer.append(actions);
      }
      return { layer, project: null };
    }

    function updateDots(index) {
      dots.hidden = index < 0;
      [...dots.children].forEach((dot, dotIndex) => {
        if (dotIndex === index) dot.setAttribute("aria-current", "step");
        else dot.removeAttribute("aria-current");
      });
    }

    function leaveLayer(layer) {
      if (!layer) return;
      layer.classList.add("is-leaving");
      layer.setAttribute("aria-hidden", "true");
      layer.querySelectorAll("a, button").forEach((control) => {
        control.tabIndex = -1;
      });
    }

    function animateCount() {
      if (countAnimation) countAnimation();
      const target = foundFacts.size;
      const from = Number(countValue.textContent);
      countAnimation = motion.animate({
        duration: 420,
        easing: motion.easeOutCubic,
        onUpdate(eased, progress) {
          countValue.textContent = String(Math.round(from + (target - from) * progress));
          countValue.style.transform = `translateY(${(1 - eased) * 0.6}em) scale(${1 + (1 - eased) * 0.42})`;
          countValue.style.opacity = String(0.55 + eased * 0.45);
        },
        onComplete() {
          countValue.textContent = String(target);
          countValue.style.transform = "";
          countValue.style.opacity = "";
        },
      });
    }

    function setStep(step, index) {
      const nextId = step ? step.id : null;
      if (nextId === activeStepId && index === activeStepIndex) return;
      activeStepId = nextId;
      activeStepIndex = index;
      if (transitionTimeline) transitionTimeline();
      if (projectTimeline) projectTimeline();
      transitionTimeline = null;
      projectTimeline = null;
      panelContent.querySelectorAll(".is-leaving").forEach((node) => node.remove());

      const previousLayer = activeLayer;
      activeLayer = null;
      panel.classList.toggle("is-fact", Boolean(step && step.kind === "fact"));
      panel.classList.toggle("is-finish", Boolean(step && step.kind === "finish"));
      setSign(wallSign, Boolean(step && step.kind === "about"));
      setSign(finishSign, Boolean(step && step.kind === "finish"));
      if (!step) {
        if (previousLayer) {
          leaveLayer(previousLayer);
          transitionTimeline = motion.timeline([{ at: 440, run: () => previousLayer.remove() }]);
        }
        panel.classList.remove("is-visible");
        panel.setAttribute("aria-hidden", "true");
        updateDots(-1);
        return;
      }

      const { layer, project } = buildStep(step, index);
      if (previousLayer) {
        leaveLayer(previousLayer);
      }
      panelContent.append(layer);
      activeLayer = layer;
      panel.setAttribute("aria-hidden", "false");
      panel.classList.add("is-visible");
      updateDots(index);
      requestAnimationFrame(() => {
        if (layer.isConnected && activeLayer === layer) {
          layer.classList.add("is-entered");
          layer.setAttribute("aria-hidden", "false");
        }
      });

      if (previousLayer) {
        transitionTimeline = motion.timeline([{ at: 460, run: () => previousLayer.remove() }]);
      }
      if (step.kind === "fact" && !foundFacts.has(step.factIndex)) {
        foundFacts.add(step.factIndex);
        animateCount();
      }
      if (project) {
        const projectEvents = [
          { at: 500, run: () => project.copy.classList.add("is-copy-visible") },
          {
            at: 1150,
            run: () => {
              project.video.classList.remove("is-waiting");
              project.video.setAttribute("aria-hidden", "false");
              project.video.tabIndex = 0;
            },
          },
        ];
        if (project.projectsLink) {
          projectEvents.push({
            at: 1400,
            run: () => {
              project.projectsLink.classList.add("is-link-visible");
              project.projectsLink.setAttribute("aria-hidden", "false");
              project.projectsLink.tabIndex = 0;
            },
          });
        }
        projectTimeline = motion.timeline(projectEvents);
      }
    }

    function addProjectToList(parent, project, includeProjectsLink = false) {
      const card = element("article", "cabin-project-card cabin-list-project");
      const image = element("img", "cabin-project-image");
      image.src = project.image;
      image.alt = project.alt;
      image.loading = "lazy";
      image.decoding = "async";
      const heading = element("h4", "cabin-panel-heading", project.title);
      const description = element("p", "cabin-copy-line", project.description);
      card.prepend(image);
      card.append(heading, description);
      card.append(link(project.video, "Watch video", "cabin-text-link", true));
      if (includeProjectsLink) {
        card.append(link(config.content.projectsLink, "Projects", "cabin-text-link"));
      }
      parent.append(card);
    }

    function addPlainHeading(parent, text, level = 3) {
      parent.append(element(`h${level}`, "cabin-panel-heading", text));
    }

    function addPlainLine(parent, text) {
      parent.append(element("p", "cabin-copy-line", text));
    }

    function buildPlainList(reduced = false) {
      plainList.replaceChildren();
      const headings = new Set();
      config.interior.steps.forEach((step) => {
        switch (step.kind) {
          case "about":
            addPlainHeading(plainList, step.title);
            addPlainLine(plainList, config.content.introHeading);
            addPlainLine(plainList, config.content.intro);
            addPlainLine(plainList, config.content.background);
            addPlainLine(plainList, config.content.hobbies);
            break;
          case "education-sports":
            addPlainHeading(plainList, step.title);
            addPlainLine(plainList, config.content.education);
            addPlainLine(plainList, config.content.sports);
            break;
          case "project":
            if (!headings.has("projects")) {
              addPlainHeading(plainList, "Projects");
              headings.add("projects");
            }
            addProjectToList(
              plainList,
              config.content.projects[step.projectIndex],
              step.projectIndex === config.content.projects.length - 1,
            );
            break;
          case "fact":
            if (!headings.has("facts")) {
              addPlainHeading(plainList, step.title);
              plainList.append(element("ul", "cabin-plain-facts"));
              headings.add("facts");
            }
            plainList.querySelector(".cabin-plain-facts").append(
              element("li", "", config.content.facts[step.factIndex]),
            );
            break;
          case "finish":
            addPlainHeading(plainList, step.title);
            addGithub(plainList);
            if (!reduced) {
              const replay = element("button", "cabin-replay-button", "Walk again");
              replay.type = "button";
              replay.addEventListener("click", () => handlers.onReplay?.());
              plainList.append(replay);
            }
            break;
          default:
            throw new Error(`Unknown cabin story step: ${step.kind}`);
        }
      });
    }

    function showList(reduced = false) {
      activeStepId = null;
      activeStepIndex = -1;
      if (transitionTimeline) transitionTimeline();
      if (projectTimeline) projectTimeline();
      if (listTimeline) listTimeline();
      listTimeline = null;
      if (activeLayer) activeLayer.remove();
      activeLayer = null;
      panel.classList.remove("is-visible");
      panel.setAttribute("aria-hidden", "true");
      setSign(wallSign, false);
      setSign(finishSign, false);
      skipButton.hidden = true;
      buildPlainList(reduced);
      plainList.hidden = false;
      plainList.classList.remove("is-visible");
      scene.classList.remove("is-restoring");
      controls.classList.remove("is-restoring");
      actions.classList.remove("is-restoring");
      if (reduced) {
        plainList.classList.add("is-visible");
        scene.hidden = true;
        controls.hidden = true;
        actions.hidden = true;
      } else {
        scene.classList.add("is-leaving");
        controls.classList.add("is-leaving");
        actions.classList.add("is-leaving");
        requestAnimationFrame(() => plainList.classList.add("is-visible"));
        listTimeline = motion.timeline([{
          at: 360,
          run: () => {
            scene.hidden = true;
            controls.hidden = true;
            actions.hidden = true;
            scene.classList.remove("is-leaving");
            controls.classList.remove("is-leaving");
            actions.classList.remove("is-leaving");
          },
        }]);
      }
      scene.setAttribute("aria-hidden", "true");
      scene.inert = true;
      root.classList.add("is-list-mode");
      handlers.onSkip?.();
    }

    function clearControls() {
      controlButtons.forEach(({ release }) => release());
      controlButtons.forEach(({ button }) => button.classList.remove("is-key-active"));
    }

    function reset() {
      foundFacts.clear();
      if (countAnimation) countAnimation();
      countAnimation = null;
      countValue.textContent = "0";
      countValue.style.transform = "";
      countValue.style.opacity = "";
      activeStepId = null;
      activeStepIndex = -1;
      if (transitionTimeline) transitionTimeline();
      if (projectTimeline) projectTimeline();
      if (listTimeline) listTimeline();
      transitionTimeline = null;
      projectTimeline = null;
      listTimeline = null;
      activeLayer = null;
      panelContent.replaceChildren();
      panel.classList.remove("is-visible");
      panel.setAttribute("aria-hidden", "true");
      progressFill.style.transform = "scaleX(0)";
      progressTrack.setAttribute("aria-valuenow", "0");
      setSign(finishSign, false);
      setSign(wallSign, false);
      plainList.replaceChildren();
      plainList.classList.remove("is-visible");
      plainList.hidden = true;
      scene.hidden = false;
      scene.inert = false;
      scene.setAttribute("aria-hidden", "false");
      controls.hidden = false;
      actions.hidden = false;
      scene.classList.remove("is-leaving");
      controls.classList.remove("is-leaving");
      actions.classList.remove("is-leaving");
      scene.classList.add("is-restoring");
      controls.classList.add("is-restoring");
      actions.classList.add("is-restoring");
      requestAnimationFrame(() => {
        scene.classList.remove("is-restoring");
        controls.classList.remove("is-restoring");
        actions.classList.remove("is-restoring");
      });
      skipButton.hidden = false;
      gestureHint.classList.remove("is-gone");
      root.classList.remove("is-list-mode");
      updateDots(-1);
      clearControls();
    }

    function setStarted() {
      gestureHint.classList.add("is-gone");
    }

    function setKeyPressed(direction, pressed) {
      keyButtons[direction].forEach((button) => button.classList.toggle("is-key-active", pressed));
    }

    skipButton.addEventListener("click", () => showList(false));

    return {
      update(progress, step, stepIndex) {
        const percent = Math.round(Math.max(0, Math.min(1, progress)) * 100);
        progressFill.style.transform = `scaleX(${percent / 100})`;
        progressTrack.setAttribute("aria-valuenow", String(percent));
        setStep(step, stepIndex);
      },
      showList,
      reset,
      setStarted,
      setKeyPressed,
      clearControls,
      destroy() {
        if (transitionTimeline) transitionTimeline();
        if (projectTimeline) projectTimeline();
        if (listTimeline) listTimeline();
        if (countAnimation) countAnimation();
        panelResizeObserver.disconnect();
        clearControls();
        hud.remove();
        dots.remove();
        panel.remove();
        wallSign.remove();
        finishSign.remove();
        gestureHint.remove();
        touchControls.remove();
        actions.remove();
        plainList.remove();
      },
    };
  }

  window.CABIN_UI = { create };
})();
