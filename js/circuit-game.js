(() => {
  const section = document.querySelector(".circuit-game");
  if (!section || !Array.isArray(window.CIRCUIT_LEVELS)) return;

  const levels = window.CIRCUIT_LEVELS;
  const canvas = section.querySelector("[data-circuit-canvas]");
  const context = canvas.getContext("2d");
  const startButton = section.querySelector("[data-circuit-start]");
  const gameControls = section.querySelector("[data-game-controls]");
  const levelSelect = section.querySelector("[data-level-select]");
  const levelList = section.querySelector("[data-level-list]");
  const switchList = section.querySelector("[data-input-switches]");
  const slotList = section.querySelector("[data-slot-list]");
  const gateTray = section.querySelector("[data-gate-tray]");
  const truthTable = section.querySelector("[data-truth-table]");
  const message = section.querySelector("[data-circuit-message]");
  const solutionExplanation = section.querySelector("[data-solution-explanation]");
  const errorMessage = section.querySelector("[data-circuit-error]");
  const storageWarning = section.querySelector("[data-storage-warning]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const storageKey = "circuit-breaker-light-the-tree";
  const gateInfo = {
    NOT: { symbol: "¬", inputs: 1 },
    AND: { symbol: "∧", inputs: 2 },
    OR: { symbol: "∨", inputs: 2 },
    XOR: { symbol: "⊕", inputs: 2 },
  };
  const screens = [...section.querySelectorAll("[data-circuit-screen]")];
  const starText = (count) => `${"★".repeat(count)}${"☆".repeat(3 - count)}`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const state = {
    screen: "start",
    levelIndex: 0,
    level: levels[0],
    gates: {},
    switches: {},
    moves: 0,
    elapsed: 0,
    remaining: 0,
    hintsRemaining: 3,
    selectedGate: null,
    history: [],
    shortCircuitAt: 0,
    shortTriggered: false,
    brokenWire: -1,
    rerouted: false,
    lastActive: {},
    lastBlockBucket: -1,
    sparks: [],
    confetti: [],
    snow: [],
    shake: 0,
    frameTime: 0,
    treeAnimationStart: 0,
    treeAnimationFrom: 0,
    progress: loadProgress(),
  };

  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let lastFrame = 0;
  let dragState = null;
  let suppressClickTimer = 0;

  function loadProgress() {
    const empty = { unlocked: 0, stars: levels.map(() => 0) };
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "null");
      if (!saved || !Array.isArray(saved.stars)) return empty;
      const stars = levels.map((_, index) => clamp(Number(saved.stars[index]) || 0, 0, 3));
      const highestSolved = stars.reduce((highest, score, index) => score > 0 ? Math.max(highest, index + 1) : highest, 0);
      return {
        stars,
        unlocked: clamp(Math.max(Number(saved.unlocked) || 0, highestSolved), 0, levels.length - 1),
      };
    } catch (error) {
      storageWarning.hidden = false;
      console.warn("Circuit Breaker progress could not be loaded.", error);
      return empty;
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state.progress));
    } catch (error) {
      storageWarning.hidden = false;
      console.warn("Circuit Breaker progress could not be saved.", error);
    }
  }

  function setMessage(text) {
    message.textContent = text;
  }

  function showScreen(name) {
    state.screen = name;
    screens.forEach((screen) => {
      screen.hidden = screen.dataset.circuitScreen !== name;
    });
    gameControls.hidden = name !== "playing";
    levelSelect.hidden = name !== "start";
    renderHeader();
    if (name === "start") renderLevelSelect();
  }

  function factsFound() {
    return state.progress.stars.filter((stars) => stars > 0).length;
  }

  function renderHeader() {
    section.querySelector("[data-facts-found]").textContent = `${factsFound()} / 5`;
    section.querySelector("[data-fact-count]").textContent = `${factsFound()} / 5`;
    section.querySelector("[data-current-level]").textContent =
      state.screen === "start" ? "Choose a level" : `${state.level.id} · ${state.level.title}`;
    section.querySelector("[data-moves]").textContent = String(state.moves);
    renderTimer();
  }

  function renderTimer() {
    const timer = section.querySelector("[data-timer]");
    const text = state.level?.timeLimit
      ? `${Math.max(0, Math.ceil(state.remaining))}s`
      : "—";
    if (timer.textContent !== text) timer.textContent = text;
  }

  function renderLevelSelect() {
    levelList.replaceChildren();
    levels.forEach((level, index) => {
      const stars = state.progress.stars[index];
      const button = document.createElement("button");
      button.className = "circuit-level-button";
      button.type = "button";
      button.disabled = index > state.progress.unlocked;
      button.setAttribute("aria-label", button.disabled
        ? `Level ${level.id}, locked`
        : `Level ${level.id}, ${stars} of 3 stars`);
      button.innerHTML = `<span>Level ${level.id}</span><span class="circuit-level-stars" aria-hidden="true">${starText(stars)}</span>`;
      button.addEventListener("click", () => beginLevel(index));
      levelList.append(button);
    });
    startButton.textContent = `Start level ${state.progress.unlocked + 1}`;
  }

  function renderFacts() {
    const factList = section.querySelector("[data-fact-list]");
    factList.replaceChildren();
    const unlocked = levels.filter((_, index) => state.progress.stars[index] > 0);
    if (!unlocked.length) {
      const empty = document.createElement("p");
      empty.className = "circuit-empty-facts";
      empty.textContent = "Solve a level to unlock its fact card.";
      factList.append(empty);
      return;
    }

    unlocked.forEach((level) => {
      const card = document.createElement("article");
      card.className = "circuit-fact-card";
      const label = document.createElement("p");
      label.className = "circuit-fact-level";
      label.textContent = `Level ${level.id} fact`;
      const copy = document.createElement("p");
      copy.textContent = level.fact;
      card.append(label, copy);
      factList.append(card);
    });
  }

  function slotX(index, count = state.level.slots.length) {
    const left = 230;
    const right = 715;
    return count < 2 ? (left + right) / 2 : left + ((right - left) * index) / (count - 1);
  }

  function renderControls() {
    switchList.replaceChildren();
    state.level.inputs.forEach((input) => {
      const button = document.createElement("button");
      button.className = "circuit-switch";
      button.type = "button";
      button.dataset.switch = input;
      button.setAttribute("aria-pressed", String(Boolean(state.switches[input])));
      button.textContent = `${input}: ${state.switches[input] ? "ON" : "OFF"}`;
      switchList.append(button);
    });

    slotList.replaceChildren();
    state.level.slots.forEach((slot) => {
      const button = document.createElement("button");
      button.className = "circuit-slot-button";
      button.type = "button";
      button.dataset.slot = String(slot.id);
      slotList.append(button);
    });

    renderSlotButtons();
    renderGateSelection();
    renderSlotAvailability();
    renderTruthTable();
    renderHeader();
  }

  function renderSlotButtons() {
    slotList.querySelectorAll("[data-slot]").forEach((button) => {
      const id = Number(button.dataset.slot);
      const gate = state.gates[id];
      button.textContent = gate ? `Slot ${id}: ${gate}` : `Slot ${id}: Empty`;
      button.setAttribute("aria-label", gate
        ? `Gate slot ${id}, ${gate}. Select a gate to replace it, or activate to clear it.`
        : `Gate slot ${id}, empty. Activate to place the selected gate.`);
      button.classList.toggle("has-gate", Boolean(gate));
    });
  }

  function renderGateSelection() {
    gateTray.querySelectorAll("[data-gate]").forEach((button) => {
      const selected = button.dataset.gate === state.selectedGate;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });
  }

  function inputValuesForRow(rowIndex) {
    const count = state.level.inputs.length;
    return Object.fromEntries(state.level.inputs.map((input, index) => [
      input,
      Boolean(rowIndex & (1 << (count - index - 1))),
    ]));
  }

  function evaluateCircuit(inputValues, gates = state.gates) {
    const outputs = {};
    for (const slot of state.level.slots) {
      const gate = gates[slot.id];
      const operands = slot.inputs.map((source) => (
        typeof source === "number" ? outputs[source] : inputValues[source]
      ));
      if (!gate || !gateInfo[gate] || gateInfo[gate].inputs !== operands.length
        || operands.some((value) => typeof value !== "boolean")) {
        outputs[slot.id] = null;
        continue;
      }

      if (gate === "NOT") outputs[slot.id] = !operands[0];
      if (gate === "AND") outputs[slot.id] = operands.every(Boolean);
      if (gate === "OR") outputs[slot.id] = operands.some(Boolean);
      if (gate === "XOR") outputs[slot.id] = operands[0] !== operands[1];
    }
    // Keep the output indeterminate until the randomly broken connection is rerouted.
    if (state.shortTriggered && !state.rerouted) return { ...outputs, [state.level.output]: null };
    return outputs;
  }

  function getTruthResults() {
    return state.level.truth.map((expected, index) => {
      const outputs = evaluateCircuit(inputValuesForRow(index));
      return { expected, actual: outputs[state.level.output] };
    });
  }

  function renderTruthTable() {
    const head = truthTable.querySelector("thead");
    const body = truthTable.querySelector("tbody");
    head.replaceChildren();
    body.replaceChildren();

    const headerRow = document.createElement("tr");
    [...state.level.inputs, "Expected", "Output"].forEach((label) => {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = label;
      headerRow.append(cell);
    });
    head.append(headerRow);

    const results = getTruthResults();
    results.forEach(({ expected, actual }, index) => {
      const row = document.createElement("tr");
      const inputValues = inputValuesForRow(index);
      state.level.inputs.forEach((input) => {
        const cell = document.createElement("td");
        cell.textContent = inputValues[input] ? "1" : "0";
        row.append(cell);
      });
      const expectedCell = document.createElement("td");
      expectedCell.textContent = expected ? "1" : "0";
      const actualCell = document.createElement("td");
      actualCell.textContent = typeof actual === "boolean" ? (actual ? "1" : "0") : "—";
      row.append(expectedCell, actualCell);
      if (typeof actual === "boolean") {
        row.classList.add(actual === expected ? "is-correct" : "is-incorrect");
      }
      body.append(row);
    });
  }

  function truthMatches() {
    // Completing a circuit is based on every input combination, not just the live switch state.
    return getTruthResults().every(({ expected, actual }) => actual === expected);
  }

  function pushHistory() {
    state.history.push({
      gates: { ...state.gates },
      switches: { ...state.switches },
      moves: state.moves,
      rerouted: state.rerouted,
    });
    if (state.history.length > 40) state.history.shift();
  }

  function beginLevel(index) {
    if (index < 0 || index >= levels.length || index > state.progress.unlocked) return;
    state.levelIndex = index;
    state.level = levels[index];
    state.gates = Object.fromEntries(state.level.slots.map((slot) => [slot.id, null]));
    state.switches = Object.fromEntries(state.level.inputs.map((input) => [input, false]));
    state.moves = 0;
    state.elapsed = 0;
    state.remaining = state.level.timeLimit;
    state.selectedGate = null;
    state.history = [];
    state.shortTriggered = false;
    state.brokenWire = -1;
    state.rerouted = false;
    state.shortCircuitAt = 3.5 + Math.random() * 3;
    state.lastActive = {};
    state.lastBlockBucket = -1;
    state.sparks.length = 0;
    state.confetti.length = 0;
    state.shake = 0;
    solutionExplanation.hidden = true;
    solutionExplanation.textContent = "";
    showScreen("playing");
    renderControls();
    section.querySelector("[data-reroute]").hidden = true;
    refreshCircuit();
    setMessage(`Level ${state.level.id}: ${state.level.title}. Match every truth-table row.`);
    canvas.focus({ preventScroll: true });
  }

  function switchGate(slotId, gate) {
    if (state.screen !== "playing" || isSlotBlocked(slotId)) {
      if (isSlotBlocked(slotId)) setMessage("That slot is blocked for a moment. Try it again shortly.");
      return;
    }
    pushHistory();
    state.gates[slotId] = gate;
    state.moves += 1;
    state.selectedGate = null;
    renderSlotButtons();
    renderGateSelection();
    setMessage(`${gate} placed in slot ${slotId}.`);
    refreshCircuit();
  }

  function clearSlot(slotId) {
    if (state.gates[slotId] == null) {
      setMessage("Select a gate from the tray first.");
      return;
    }
    pushHistory();
    state.gates[slotId] = null;
    state.moves += 1;
    renderSlotButtons();
    refreshCircuit();
    setMessage(`Slot ${slotId} cleared.`);
  }

  function refreshCircuit() {
    const outputs = evaluateCircuit(state.switches);
    Object.entries(outputs).forEach(([slotId, value]) => {
      if (value === true && state.lastActive[slotId] !== true) {
        const index = state.level.slots.findIndex((slot) => slot.id === Number(slotId));
        emitSparks(slotX(index), 295, "#b8ffe6", 12);
      }
      state.lastActive[slotId] = value === true;
    });

    renderHeader();
    renderSlotButtons();
    renderSlotAvailability();
    renderTruthTable();
    const output = outputs[state.level.output];
    section.querySelector("[data-output-status]").textContent =
      typeof output === "boolean" ? `Output: ${output ? "ON" : "OFF"}` : "Output: incomplete";
    if (state.screen === "playing" && truthMatches()
      && (!state.level.shortCircuit || (state.shortTriggered && state.rerouted))) {
      finishLevel();
    }
  }

  function finishLevel() {
    const previousFacts = factsFound();
    const timedScore = state.level.timeLimit
      ? state.remaining >= state.level.timeTarget
      : state.elapsed <= state.level.timeTarget;
    const stars = state.moves <= state.level.moveTarget && timedScore
      ? 3
      : state.moves <= state.level.moveTarget + 2 ? 2 : 1;
    state.progress.stars[state.levelIndex] = Math.max(state.progress.stars[state.levelIndex], stars);
    state.progress.unlocked = Math.max(state.progress.unlocked, Math.min(state.levelIndex + 1, levels.length - 1));
    saveProgress();
    renderHeader();
    renderFacts();
    renderLevelSelect();
    state.treeAnimationFrom = previousFacts;
    state.treeAnimationStart = performance.now();
    emitConfetti();
    if (factsFound() === levels.length) {
      showScreen("final");
      section.querySelector("[data-play-again]").focus({ preventScroll: true });
      setMessage("Every circuit is complete. The tree is fully lit!");
    } else {
      section.querySelector("[data-solved-title]").textContent =
        `Level ${state.level.id} complete · ${starText(stars)}`;
      section.querySelector("[data-solved-copy]").textContent =
        `You earned ${stars} star${stars === 1 ? "" : "s"} in ${state.moves} moves. Your fact card is unlocked.`;
      showScreen("solved");
      section.querySelector("[data-next-level]").focus({ preventScroll: true });
      setMessage(`Level ${state.level.id} solved. The next tree string is lighting up.`);
    }
  }

  function failLevel() {
    showScreen("failed");
    section.querySelector("[data-retry-level]").focus({ preventScroll: true });
    setMessage(`Level ${state.level.id} timed out. Retry to try the circuit again.`);
  }

  function isSlotBlocked(slotId) {
    if (!state.level?.movingObstacles || state.screen !== "playing") return false;
    const index = state.level.slots.findIndex((slot) => slot.id === slotId);
    if (index < 0) return false;
    const x = slotX(index);
    const obstaclePositions = [
      205 + ((state.elapsed * 185 + 10) % 575),
      205 + ((state.elapsed * 185 + 310) % 575),
    ];
    return obstaclePositions.some((obstacleX) => Math.abs(obstacleX - x) < 38);
  }

  function renderSlotAvailability() {
    slotList.querySelectorAll("[data-slot]").forEach((button) => {
      const id = Number(button.dataset.slot);
      const blocked = isSlotBlocked(id);
      button.disabled = state.screen !== "playing" || blocked;
      button.classList.toggle("is-blocked", blocked);
      button.setAttribute("aria-label", blocked
        ? `Gate slot ${id} is temporarily blocked by a moving obstacle.`
        : (state.gates[id]
          ? `Gate slot ${id}, ${state.gates[id]}. Select a gate to replace it, or activate to clear it.`
          : `Gate slot ${id}, empty. Activate to place the selected gate.`));
    });
    section.querySelector("[data-undo]").disabled = state.history.length === 0;
    section.querySelector("[data-hint]").disabled = state.hintsRemaining <= 0;
    section.querySelector("[data-hints-left]").textContent = String(state.hintsRemaining);
    section.querySelector("[data-reroute]").hidden = !state.shortTriggered || state.rerouted;
  }

  function useHint() {
    if (state.screen !== "playing") return;
    if (state.hintsRemaining <= 0) {
      setMessage("No hints left for this run.");
      return;
    }
    state.hintsRemaining -= 1;
    renderSlotAvailability();
    setMessage(state.level.hint);
  }

  function showSolution() {
    if (state.screen !== "playing") return;
    const assignments = state.level.slots.map((slot) => {
      const gate = state.level.solution[slot.id];
      if (!gateInfo[gate] || gateInfo[gate].inputs !== slot.inputs.length) {
        console.error(`Circuit solution for level ${state.level.id}, slot ${slot.id}, is invalid.`);
        setMessage("The solution data is invalid; this level can't be auto-solved.");
        return null;
      }
      return [slot.id, gate];
    });
    if (assignments.some((assignment) => assignment === null)) return;

    const changed = assignments.filter(([slotId, gate]) => state.gates[slotId] !== gate).length;
    if (changed) pushHistory();
    state.gates = Object.fromEntries(assignments);
    state.moves += changed;
    state.selectedGate = null;
    solutionExplanation.textContent = state.level.explanation;
    solutionExplanation.hidden = false;
    renderGateSelection();
    setMessage("Correct gates placed automatically.");
    refreshCircuit();
  }

  function undo() {
    const previous = state.history.pop();
    if (!previous) return;
    state.gates = previous.gates;
    state.switches = previous.switches;
    state.moves = previous.moves;
    state.rerouted = previous.rerouted;
    state.selectedGate = null;
    renderControls();
    refreshCircuit();
    setMessage("Last move undone.");
  }

  function resetLevel() {
    if (state.screen !== "playing") return;
    pushHistory();
    state.gates = Object.fromEntries(state.level.slots.map((slot) => [slot.id, null]));
    state.switches = Object.fromEntries(state.level.inputs.map((input) => [input, false]));
    state.moves = 0;
    state.rerouted = false;
    state.selectedGate = null;
    renderControls();
    refreshCircuit();
    setMessage("Circuit cleared. The level timer keeps running.");
  }

  function rerouteWire() {
    if (state.screen !== "playing" || !state.shortTriggered || state.rerouted) return;
    pushHistory();
    state.rerouted = true;
    state.moves += 1;
    renderSlotAvailability();
    setMessage("Wire rerouted through the backup path.");
    refreshCircuit();
  }

  function beginFromMenu() {
    beginLevel(state.progress.unlocked);
  }

  function pointForInput(input) {
    const index = state.level.inputs.indexOf(input);
    return { x: 112, y: [185, 295, 405][index] };
  }

  function pointForSlot(slotId, output = false) {
    const index = state.level.slots.findIndex((slot) => slot.id === slotId);
    return { x: slotX(index) + (output ? 32 : -32), y: 295 };
  }

  function pointForSource(source) {
    return typeof source === "number" ? pointForSlot(source, true) : pointForInput(source);
  }

  function wireList() {
    const wires = [];
    state.level.slots.forEach((slot, index) => {
      slot.inputs.forEach((source, inputIndex) => {
        wires.push({
          from: pointForSource(source),
          to: { x: slotX(index) - 32, y: 295 + (inputIndex - (slot.inputs.length - 1) / 2) * 18 },
          source,
          destination: slot.id,
        });
      });
    });
    wires.push({
      from: pointForSlot(state.level.output, true),
      to: { x: 826, y: 295 },
      source: state.level.output,
      destination: "lamp",
    });
    return wires;
  }

  function outputForSource(source, inputValues = state.switches) {
    if (typeof source !== "number") return inputValues[source];
    return evaluateCircuit(inputValues)[source];
  }

  function bezierPoint(start, control1, control2, end, t) {
    const inverse = 1 - t;
    return {
      x: inverse ** 3 * start.x + 3 * inverse ** 2 * t * control1.x
        + 3 * inverse * t ** 2 * control2.x + t ** 3 * end.x,
      y: inverse ** 3 * start.y + 3 * inverse ** 2 * t * control1.y
        + 3 * inverse * t ** 2 * control2.y + t ** 3 * end.y,
    };
  }

  function drawWire(wire, index, inputValues) {
    const broken = index === state.brokenWire && state.shortTriggered && !state.rerouted;
    const detour = index === state.brokenWire && state.rerouted;
    const vertical = wire.to.y - wire.from.y;
    const direction = wire.to.x >= wire.from.x ? 1 : -1;
    const offset = detour ? -42 : 0;
    const control1 = { x: wire.from.x + direction * 38, y: wire.from.y + vertical * 0.28 + offset };
    const control2 = { x: wire.to.x - direction * 38, y: wire.to.y - vertical * 0.28 + offset };
    const value = outputForSource(wire.source, inputValues);
    context.save();
    context.beginPath();
    context.moveTo(wire.from.x, wire.from.y);
    context.bezierCurveTo(control1.x, control1.y, control2.x, control2.y, wire.to.x, wire.to.y);
    context.lineWidth = broken ? 3 : 2;
    context.strokeStyle = broken ? "#ff586b" : value === true ? "#8affd5" : "#547b88";
    context.globalAlpha = broken ? 0.9 : 0.64;
    if (broken) context.setLineDash([8, 8]);
    context.shadowColor = broken ? "#ff586b" : "#7fffd1";
    context.shadowBlur = value === true || broken ? 13 : 3;
    context.stroke();
    context.setLineDash([]);

    if (!broken) {
      const progress = reducedMotion ? 0.5 : (state.frameTime * 0.00042 + index * 0.137) % 1;
      const point = bezierPoint(wire.from, control1, control2, wire.to, progress);
      context.globalAlpha = value === true ? 1 : 0.68;
      context.fillStyle = value === false ? "#78acbd" : "#d7fff1";
      context.shadowColor = "#8bffe0";
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(point.x, point.y, value === true ? 4 : 2.8, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }

  function roundRect(x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawSwitches() {
    const compact = width < 600;
    const uiScale = compact ? Math.min(3, 1000 / width) : 1;
    state.level.inputs.forEach((input) => {
      const point = pointForInput(input);
      const on = Boolean(state.switches[input]);
      context.save();
      context.shadowColor = on ? "#80ffd2" : "#9cb6bf";
      context.shadowBlur = on ? 16 : 4;
      roundRect(point.x - 41, point.y - 22, 82, 44, 13);
      context.fillStyle = on ? "#163d36" : "#14252c";
      context.fill();
      context.strokeStyle = on ? "#80ffd2" : "#527481";
      context.lineWidth = 2;
      context.stroke();
      context.shadowBlur = 0;
      context.fillStyle = "#eefcf7";
      context.font = `700 ${14 * uiScale}px system-ui, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(compact ? input : `${input}  ${on ? "ON" : "OFF"}`, point.x, point.y);
      context.restore();
    });
  }

  function drawGateSlots(inputValues) {
    const compact = width < 600;
    const uiScale = compact ? Math.min(3, 1000 / width) : 1;
    const outputs = evaluateCircuit(inputValues);
    state.level.slots.forEach((slot, index) => {
      const x = slotX(index);
      const y = 295;
      const gate = state.gates[slot.id];
      const active = outputs[slot.id] === true;
      context.save();
      roundRect(x - 34, y - 37, 68, 74, 12);
      context.fillStyle = gate ? "#102c2b" : "#111f26";
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = active ? "#94ffdc" : gate ? "#4c8f82" : "#66808a";
      if (!gate) context.setLineDash([5, 5]);
      context.shadowColor = active ? "#75ffd2" : "transparent";
      context.shadowBlur = active ? 18 : 0;
      context.stroke();
      context.setLineDash([]);
      context.shadowBlur = 0;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#91a8ae";
      context.font = `600 ${10 * uiScale}px system-ui, sans-serif`;
      context.fillText(compact ? `#${slot.id}` : `SLOT ${slot.id}`, x, y - 20);
      context.fillStyle = gate ? "#effff8" : "#6e858e";
      const label = compact && gate ? gateInfo[gate].symbol : gate || "+";
      context.font = `700 ${(compact ? (gate ? 22 : 23) * uiScale : gate ? 15 : 23)}px system-ui, sans-serif`;
      context.fillText(label, x, y + 7);
      context.restore();
    });
  }

  function drawLamp(inputValues) {
    const output = evaluateCircuit(inputValues)[state.level.output];
    const lit = output === true;
    context.save();
    context.shadowColor = lit ? "#ffe58d" : "#9cb6bf";
    context.shadowBlur = lit ? 26 : 4;
    context.beginPath();
    context.arc(826, 295, 22, 0, Math.PI * 2);
    context.fillStyle = lit ? "#ffdf75" : output === false ? "#23353a" : "#281f27";
    context.fill();
    context.strokeStyle = lit ? "#fff2bd" : output === false ? "#78939a" : "#a45b65";
    context.lineWidth = 2;
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = lit ? "#fff7d4" : "#b8c5c6";
    const uiScale = width < 600 ? Math.min(3, 1000 / width) : 1;
    context.font = `700 ${9 * uiScale}px system-ui, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("OUT", 826, 295);
    context.restore();
  }

  function drawTree() {
    const x = 925;
    context.save();
    context.shadowColor = "#65f6bc";
    context.shadowBlur = 18;
    const gradient = context.createLinearGradient(x, 120, x, 445);
    gradient.addColorStop(0, "#287d59");
    gradient.addColorStop(1, "#123a32");
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(x, 112);
    context.lineTo(x - 87, 438);
    context.lineTo(x + 87, 438);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "#8ddbb3";
    context.globalAlpha = 0.55;
    context.stroke();
    context.globalAlpha = 1;

    const count = factsFound();
    let activeStrings = count;
    if (state.treeAnimationStart && state.screen !== "playing") {
      const progress = (state.frameTime - state.treeAnimationStart) / 580;
      activeStrings = Math.min(count, state.treeAnimationFrom + (progress >= 1 ? 1 : 0));
    }
    const stringYs = [193, 244, 295, 346, 397];
    stringYs.forEach((y, index) => {
      const halfWidth = 17 + index * 13;
      const active = index < activeStrings;
      context.beginPath();
      context.moveTo(x - halfWidth, y);
      context.quadraticCurveTo(x, y + 18, x + halfWidth, y);
      context.strokeStyle = active ? "#f5d875" : "#45645a";
      context.globalAlpha = active ? 0.9 : 0.55;
      context.lineWidth = 1.5;
      context.stroke();
      for (let bulb = 0; bulb < 5; bulb += 1) {
        const t = bulb / 4;
        const px = x - halfWidth + 2 * halfWidth * t;
        const py = y + Math.sin(t * Math.PI) * 18;
        context.beginPath();
        context.arc(px, py, active ? 4 : 2.8, 0, Math.PI * 2);
        context.fillStyle = active ? ["#ffe38b", "#9ce9ff", "#ff9ba7", "#eaffba", "#ffe38b"][bulb] : "#60776e";
        context.globalAlpha = active ? 0.9 + (reducedMotion ? 0 : Math.sin(state.frameTime * 0.006 + bulb) * 0.1) : 0.6;
        context.shadowColor = active ? context.fillStyle : "transparent";
        context.shadowBlur = active ? 12 : 0;
        context.fill();
      }
    });

    context.shadowBlur = 0;
    context.globalAlpha = 1;
    context.fillStyle = "#704c35";
    context.fillRect(x - 13, 433, 26, 48);
    context.fillStyle = "#fff0a8";
    context.shadowColor = "#ffe68a";
    context.shadowBlur = 14;
    context.beginPath();
    context.moveTo(x, 83);
    context.lineTo(x + 9, 104);
    context.lineTo(x + 31, 106);
    context.lineTo(x + 15, 121);
    context.lineTo(x + 20, 143);
    context.lineTo(x, 131);
    context.lineTo(x - 20, 143);
    context.lineTo(x - 15, 121);
    context.lineTo(x - 31, 106);
    context.lineTo(x - 9, 104);
    context.closePath();
    context.fill();
    context.restore();
  }

  function drawObstacles() {
    if (!state.level.movingObstacles || state.screen !== "playing") return;
    const positions = [
      205 + ((state.elapsed * 185 + 10) % 575),
      205 + ((state.elapsed * 185 + 310) % 575),
    ];
    positions.forEach((x) => {
      context.save();
      context.fillStyle = "#ff9e7a";
      context.globalAlpha = 0.28;
      context.shadowColor = "#ff9276";
      context.shadowBlur = 14;
      roundRect(x - 27, 249, 54, 92, 12);
      context.fill();
      context.strokeStyle = "#ffb08d";
      context.globalAlpha = 0.75;
      context.lineWidth = 2;
      context.stroke();
      context.restore();
    });
  }

  function drawEffects(delta) {
    if (!reducedMotion) {
      state.snow.forEach((flake) => {
        flake.y += flake.speed * delta;
        flake.x += Math.sin(state.frameTime * 0.001 + flake.phase) * delta * 0.02;
        if (flake.y > 1.02) {
          flake.y = -0.02;
          flake.x = Math.random();
        }
      });
    }
    context.save();
    context.fillStyle = "#e8f8ff";
    state.snow.forEach((flake) => {
      context.globalAlpha = reducedMotion ? 0.3 : 0.7;
      context.beginPath();
      context.arc(flake.x * 1000, flake.y * 560, flake.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.restore();

    [state.sparks, state.confetti].forEach((collection) => {
      collection.forEach((particle) => {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vy += particle.gravity * delta;
        particle.life -= delta;
        context.save();
        context.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
        context.fillStyle = particle.color;
        context.shadowColor = particle.color;
        context.shadowBlur = 8;
        if (particle.square) {
          context.translate(particle.x, particle.y);
          context.rotate(particle.rotation + state.frameTime * 0.004);
          context.fillRect(-3, -5, 6, 10);
        } else {
          context.beginPath();
          context.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      });
      for (let index = collection.length - 1; index >= 0; index -= 1) {
        if (collection[index].life <= 0) collection.splice(index, 1);
      }
    });
  }

  function emitSparks(x, y, color, count) {
    if (reducedMotion) return;
    for (let index = 0; index < count && state.sparks.length < 120; index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 28 + Math.random() * 85;
      state.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 24,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        color,
        square: false,
      });
    }
  }

  function emitConfetti() {
    if (reducedMotion) return;
    const colors = ["#f3d87c", "#9ce9ff", "#92f2c5", "#ff9ba7", "#ffffff"];
    for (let index = 0; index < 110 && state.confetti.length < 150; index += 1) {
      state.confetti.push({
        x: Math.random() * 1000,
        y: -Math.random() * 250,
        vx: (Math.random() - 0.5) * 130,
        vy: 45 + Math.random() * 150,
        gravity: 35,
        life: 2.7 + Math.random() * 1.3,
        maxLife: 4,
        color: colors[index % colors.length],
        square: true,
        rotation: Math.random() * Math.PI,
      });
    }
  }

  function drawCanvas(delta) {
    context.setTransform(pixelRatio * width / 1000, 0, 0, pixelRatio * height / 560, 0, 0);
    context.clearRect(0, 0, 1000, 560);
    const shake = reducedMotion ? 0 : state.shake * 8;
    context.save();
    if (shake > 0) context.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);

    const background = context.createLinearGradient(0, 0, 1000, 560);
    background.addColorStop(0, "#071a25");
    background.addColorStop(0.55, "#0b2932");
    background.addColorStop(1, "#102e2c");
    context.fillStyle = background;
    context.fillRect(0, 0, 1000, 560);
    context.strokeStyle = "#98d3d21a";
    context.lineWidth = 1;
    for (let x = 0; x <= 1000; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, 560);
      context.stroke();
    }
    for (let y = 0; y <= 560; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(1000, y);
      context.stroke();
    }

    const inputs = state.switches;
    const wires = wireList();
    wires.forEach((wire, index) => drawWire(wire, index, inputs));
    drawSwitches();
    drawGateSlots(inputs);
    drawLamp(inputs);
    drawTree();
    drawObstacles();
    drawEffects(delta);
    context.restore();
    state.shake = Math.max(0, state.shake - delta * 1.5);
  }

  function update(delta) {
    if (state.screen !== "playing") return;
    state.elapsed += delta;
    if (state.level.timeLimit) {
      state.remaining = Math.max(0, state.level.timeLimit - state.elapsed);
      renderTimer();
      if (state.remaining <= 0) {
        failLevel();
        return;
      }
    }
    if (state.level.shortCircuit && !state.shortTriggered && state.elapsed >= state.shortCircuitAt) {
      state.shortTriggered = true;
      state.brokenWire = Math.floor(Math.random() * wireList().length);
      state.shake = reducedMotion ? 0 : 0.8;
      emitSparks(450, 295, "#ff6577", 32);
      renderSlotAvailability();
      refreshCircuit();
      setMessage("Short circuit! Reroute the broken wire to restore the signal.");
    }
    const blockBucket = Math.floor(state.elapsed * 8);
    if (blockBucket !== state.lastBlockBucket) {
      state.lastBlockBucket = blockBucket;
      renderSlotAvailability();
    }
  }

  function frame(time) {
    const delta = lastFrame ? Math.min((time - lastFrame) / 1000, 0.05) : 0;
    lastFrame = time;
    state.frameTime = time;
    if (!document.hidden) update(delta);
    drawCanvas(delta);
    window.requestAnimationFrame(frame);
  }

  function chooseGate(gate) {
    if (state.screen !== "playing") return;
    state.selectedGate = gate;
    renderGateSelection();
    setMessage(`${gate} selected. Choose a slot.`);
  }

  function onGateTrayClick(event) {
    const button = event.target.closest("[data-gate]");
    if (button) chooseGate(button.dataset.gate);
  }

  function onSlotClick(event) {
    const button = event.target.closest("[data-slot]");
    if (!button || state.screen !== "playing") return;
    const slotId = Number(button.dataset.slot);
    if (state.selectedGate) {
      switchGate(slotId, state.selectedGate);
    } else {
      clearSlot(slotId);
    }
  }

  gateTray.addEventListener("click", onGateTrayClick);
  section.addEventListener("click", (event) => {
    if (!suppressClickTimer) return;
    window.clearTimeout(suppressClickTimer);
    suppressClickTimer = 0;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  slotList.addEventListener("click", onSlotClick);
  switchList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-switch]");
    if (!button || state.screen !== "playing") return;
    const input = button.dataset.switch;
    pushHistory();
    state.switches[input] = !state.switches[input];
    state.moves += 1;
    button.setAttribute("aria-pressed", String(state.switches[input]));
    button.textContent = `${input}: ${state.switches[input] ? "ON" : "OFF"}`;
    refreshCircuit();
    setMessage(`Switch ${input} is ${state.switches[input] ? "ON" : "OFF"}.`);
  });

  gateTray.addEventListener("pointerdown", (event) => {
    const button = event.target.closest("[data-gate]");
    if (!button || event.button !== 0 || state.screen !== "playing") return;
    dragState = {
      pointerId: event.pointerId,
      gate: button.dataset.gate,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
  });
  window.addEventListener("pointermove", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    if (!dragState.moved && Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) > 8) {
      dragState.moved = true;
      state.selectedGate = dragState.gate;
      renderGateSelection();
    }
    if (dragState.moved) event.preventDefault();
  }, { passive: false });
  window.addEventListener("pointerup", (event) => {
    if (!dragState || event.pointerId !== dragState.pointerId) return;
    if (dragState.moved) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-slot]");
      if (target) switchGate(Number(target.dataset.slot), dragState.gate);
      suppressClickTimer = window.setTimeout(() => { suppressClickTimer = 0; }, 250);
      event.preventDefault();
    }
    dragState = null;
  });
  window.addEventListener("pointercancel", () => { dragState = null; });

  startButton.addEventListener("click", beginFromMenu);
  section.querySelector("[data-hint]").addEventListener("click", useHint);
  section.querySelector("[data-show-solution]").addEventListener("click", showSolution);
  section.querySelector("[data-undo]").addEventListener("click", undo);
  section.querySelector("[data-reset]").addEventListener("click", resetLevel);
  section.querySelector("[data-reroute]").addEventListener("click", rerouteWire);
  section.querySelector("[data-retry-level]").addEventListener("click", () => beginLevel(state.levelIndex));
  section.querySelector("[data-next-level]").addEventListener("click", () => beginLevel(state.levelIndex + 1));
  section.querySelector("[data-play-again]").addEventListener("click", () => beginLevel(0));
  section.querySelectorAll("[data-level-menu]").forEach((button) => {
    button.addEventListener("click", () => {
      showScreen("start");
      startButton.focus({ preventScroll: true });
    });
  });
  window.addEventListener("blur", () => { dragState = null; });
  document.addEventListener("visibilitychange", () => { lastFrame = 0; });
  window.addEventListener("resize", resizeCanvas);

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
  }

  function start() {
    if (!context) {
      errorMessage.hidden = false;
      startButton.disabled = true;
      return;
    }
    state.snow = Array.from({ length: 46 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.03 + Math.random() * 0.1,
      radius: 0.8 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    }));
    renderHeader();
    renderFacts();
    renderLevelSelect();
    resizeCanvas();
    window.requestAnimationFrame(frame);
  }

  if (!context) {
    errorMessage.hidden = false;
    startButton.disabled = true;
    section.querySelectorAll(".circuit-level-button").forEach((button) => { button.disabled = true; });
    return;
  }
  start();
})();
