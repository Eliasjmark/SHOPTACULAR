// Bara den egna webbläsaren spelar musik. Första klicket låser upp ljudet även med spärrad autostart.
export function soundtrack() {
  const tracks = ["shop-tacular", "sandningen-1974", "shoptacular-treblo"].map((name) => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.volume = 0;
    audio.src = "./music/" + name + ".mp3";
    return audio;
  });
  let level = 2,
    target = 2,
    fade = 0,
    muted = false,
    unlocked = false,
    speaking = false;
  const volumes = [0, 0.14, 0.31, 0.52, 0.76];
  try {
    const v = localStorage.getItem("channel34.music");
    if (v !== null && /^[0-4]$/.test(v)) level = Number(v);
  } catch {}
  const label = () => ["OFF", "LOW", "MEDIUM", "HIGH", "MAX"][level];
  function sync() {
    const wanted = muted || !level || document.hidden ? -1 : target;
    cancelAnimationFrame(fade);
    if (wanted >= 0 && tracks[wanted].paused) tracks[wanted].play().catch(() => {});
    let then = performance.now();
    const frame = (now) => {
      const step = Math.max(0, Math.min(1, (now - then) / 420));
      then = now;
      let moving = false;
      tracks.forEach((t, i) => {
        const volume = i === wanted ? volumes[level] * (speaking && i === 1 ? 0.32 : 1) : 0;
        t.volume =
          Math.abs(t.volume - volume) <= step ? volume : t.volume + Math.sign(volume - t.volume) * step;
        if (!t.volume && !volume && !t.paused) t.pause();
        if (t.volume !== volume) moving = true;
      });
      if (moving) fade = requestAnimationFrame(frame);
    };
    if (document.hidden) tracks.forEach((t) => t.pause());
    else fade = requestAnimationFrame(frame);
  }
  function unlock() {
    if (!unlocked && level && !muted) {
      unlocked = true;
      for (const [i, t] of tracks.entries())
        if (i !== target) {
          t.play()
            .then(() => {
              if (i !== target) t.pause();
            })
            .catch(() => {});
        }
    }
    if (tracks[target].paused) sync();
  }
  for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, unlock, true);
  document.addEventListener("visibilitychange", sync);
  return {
    tracks,
    label,
    scene(screen) {
      const next = screen === "title" ? 2 : screen === "play" ? 1 : 0;
      if (next !== target || tracks[next].paused) {
        target = next;
        sync();
      }
    },
    duck(active) {
      if (active === speaking) return;
      speaking = active;
      sync();
    },
    listen() {
      if (!level) level = 2;
      muted = false;
      sync();
    },
    toggle() {
      muted = !muted;
      if (!level) {
        level = 2;
        muted = false;
      }
      sync();
      return muted;
    },
    cycle() {
      level = (level + 1) % volumes.length;
      muted = false;
      try {
        localStorage.setItem("channel34.music", String(level));
      } catch {}
      sync();
    },
  };
}
