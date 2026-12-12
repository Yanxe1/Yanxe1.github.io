(() => {
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const easeOutCubic = (value) => 1 - (1 - clamp(value)) ** 3;
  const easeInOutCubic = (value) => {
    const t = clamp(value);
    return t < 0.5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2;
  };

  function timeline(events, onComplete = () => {}) {
    const ordered = [...events].sort((a, b) => a.at - b.at);
    let frameId = 0;
    let startedAt = 0;
    let index = 0;
    let cancelled = false;

    function tick(timestamp) {
      if (cancelled) return;
      if (!startedAt) startedAt = timestamp;
      const elapsed = timestamp - startedAt;
      while (index < ordered.length && ordered[index].at <= elapsed) {
        ordered[index].run();
        index += 1;
      }
      if (index < ordered.length) {
        frameId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }

  function animate({ delay = 0, duration = 400, easing = easeOutCubic, onUpdate, onComplete = () => {} }) {
    let startAt = 0;
    let frameId = 0;
    let cancelled = false;

    function tick(timestamp) {
      if (cancelled) return;
      if (!startAt) startAt = timestamp + delay;
      if (timestamp < startAt) {
        frameId = requestAnimationFrame(tick);
        return;
      }
      const progress = duration <= 0 ? 1 : clamp((timestamp - startAt) / duration);
      onUpdate(easing(progress), progress);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      if (frameId) cancelAnimationFrame(frameId);
    };
  }

  window.CABIN_MOTION = Object.freeze({ animate, timeline, easeOutCubic, easeInOutCubic });
})();
