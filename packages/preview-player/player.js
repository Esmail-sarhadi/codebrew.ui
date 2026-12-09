/**
 * codebrew.ui preview player
 *
 * Runs a real composition (projects/<slug>/index.html) live in the browser so the preview is
 * the same thing the reel video shows: the same markup, the same GSAP timeline, the same
 * title, brand pill and logo end card — frame for frame, without a video file.
 *
 * A composition is a paused GSAP timeline on a fixed 1080x1920 canvas, written against the
 * HyperFrames contract (class="clip" + data-start/data-duration, scene hosts with
 * data-composition-src, <audio> with data-start/data-duration/data-volume). Without the
 * HyperFrames runtime nothing moves, so this player supplies the three things the runtime does:
 *   1. clip visibility over time (show a clip only inside its window),
 *   2. scene mounting (fetch the scene file, inject its <template>, register its timeline,
 *      and seek it to root-time minus the host start),
 *   3. audio sync (optional, off by default because browsers block autoplay with sound).
 *
 * No dependencies. ES module.
 *
 * const api = mountPreview(container, { url: '/preview/lamp-login/index.html' });
 * api.on('time', ({ time, duration, paused }) => {});
 */

const CANVAS = { width: 1080, height: 1920 };

// GSAP's seek() suppresses events by default, and a tween only re-renders (and so only
// fires onUpdate) when the playhead actually crosses it. The renderer steps from 0, so
// counters and text driven by onUpdate only update that way. Seeking from 0 with events
// enabled reproduces the rendered frames exactly.
const seekExact = (tl, t) => {
  if (!tl) return;
  const target = Math.max(0, Math.min(tl.duration(), t));
  tl.seek(0, false);
  tl.seek(target, false);
};


export function mountPreview(container, { url, chrome = [], hideChrome = false, autoplay = true, title = "Live preview" } = {}) {
  const listeners = { time: [], state: [] };
  const emit = (name, detail) => listeners[name].forEach((fn) => fn(detail));

  const iframe = document.createElement("iframe");
  iframe.className = "cb-preview__frame";
  iframe.title = title;
  iframe.loading = "lazy";
  iframe.setAttribute("scrolling", "no");
  iframe.style.cssText =
    `position:absolute;top:0;left:0;width:${CANVAS.width}px;height:${CANVAS.height}px;` +
    // max-width:none matters: a global `iframe { max-width: 100% }` reset would otherwise
    // shrink the 1080px canvas to the container width and crop the composition.
    "max-width:none;max-height:none;border:0;transform-origin:top left;background:#070A1A;";
  container.appendChild(iframe);

  let rootTimeline = null;
  let clips = [];
  let scenes = [];
  let audios = [];
  let raf = 0;
  let ready = false;
  let destroyed = false;
  let soundOn = false;
  let userPaused = false;

  const fit = () => {
    if (destroyed) return;
    const k = Math.min(container.clientWidth / CANVAS.width, container.clientHeight / CANVAS.height);
    iframe.style.transform = `scale(${k})`;
    iframe.style.left = `${Math.max(0, (container.clientWidth - CANVAS.width * k) / 2)}px`;
    iframe.style.top = `${Math.max(0, (container.clientHeight - CANVAS.height * k) / 2)}px`;
  };

  // --- the three runtime duties -------------------------------------------------------
  const applyClips = (t) => {
    for (const c of clips) {
      const on = t >= c.start && t < c.start + c.dur;
      if (c.hidden) { c.el.style.display = "none"; continue; }
      c.el.style.visibility = on ? "visible" : "hidden";
    }
  };

  const applyScenes = (t) => {
    for (const s of scenes) {
      const local = t - s.start;
      const on = local >= 0 && local < s.dur;
      s.host.style.visibility = on ? "visible" : "hidden";
      if (s.timeline) seekExact(s.timeline, on ? local : 0);
    }
  };

  const applyAudio = (t, playing) => {
    for (const a of audios) {
      const local = t - a.start;
      const active = local >= 0 && local < a.dur;
      if (!soundOn || !playing || !active) {
        if (!a.el.paused) a.el.pause();
        continue;
      }
      a.el.muted = false;
      a.el.volume = a.vol;
      if (Math.abs(a.el.currentTime - local) > 0.3) a.el.currentTime = Math.max(0, local);
      if (a.el.paused) a.el.play().catch(() => {});
    }
  };

  const tick = () => {
    if (!rootTimeline || destroyed) return;
    const t = rootTimeline.time();
    applyClips(t);
    applyScenes(t);
    applyAudio(t, !rootTimeline.paused());
    emit("time", { time: t, duration: rootTimeline.duration(), paused: rootTimeline.paused() });
    raf = requestAnimationFrame(tick);
  };

  const mountScenes = async (doc, win) => {
    const hosts = [...doc.querySelectorAll("[data-composition-src]")];
    for (const host of hosts) {
      const src = host.getAttribute("data-composition-src");
      const start = parseFloat(host.dataset.start || "0");
      const dur = parseFloat(host.dataset.duration || "15");
      try {
        // The scene path is relative to the composition document, not to the page that
        // hosts the preview, so resolve it against the iframe's own URL.
        const sceneUrl = new URL(src, win.location.href).href;
        const html = await (await fetch(sceneUrl)).text();
        const parsed = new DOMParser().parseFromString(html, "text/html");
        const tpl = parsed.querySelector("template");
        if (!tpl) continue;
        const frag = tpl.content.cloneNode(true);
        const scripts = [...frag.querySelectorAll("script")];
        host.appendChild(frag);
        for (const old of scripts) {
          const el = doc.createElement("script");
          el.textContent = old.textContent;
          doc.body.appendChild(el);
        }
        const id = host.getAttribute("data-composition-id");
        scenes.push({ host, start, dur, timeline: (win.__timelines && win.__timelines[id]) || null });
      } catch (err) {
        emit("state", { ready, error: `scene ${src} failed: ${err}` });
      }
    }
  };

  const onLoad = async () => {
    if (destroyed) return;
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) return;

    if (hideChrome) chrome.forEach((sel) => doc.querySelectorAll(sel).forEach((el) => { el.style.display = "none"; }));

    clips = [...doc.querySelectorAll('[data-composition-id="main"] > .clip, [data-composition-id="main"] > [data-composition-src]')]
      .map((el) => ({
        el,
        start: parseFloat(el.dataset.start || "0"),
        dur: parseFloat(el.dataset.duration || "15"),
        hidden: el.hasAttribute("data-hidden"),
      }));

    audios = [...doc.querySelectorAll("audio[data-start]")].map((el) => ({
      el,
      start: parseFloat(el.dataset.start || "0"),
      dur: parseFloat(el.dataset.duration || "15"),
      vol: parseFloat(el.dataset.volume || "1"),
    }));
    audios.forEach((a) => { a.el.muted = true; a.el.preload = "none"; });
    doc.querySelectorAll("video").forEach((v) => { v.muted = true; });

    await mountScenes(doc, win);

    fit();
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(fit).observe(container);

    rootTimeline = win.__timelines && win.__timelines.main ? win.__timelines.main : null;
    ready = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rootTimeline && autoplay && !reduce) {
      rootTimeline.play();
      userPaused = false;
    } else if (rootTimeline) {
      seekExact(rootTimeline, 0);
      userPaused = true;
    }
    emit("state", { ready, hasTimeline: !!rootTimeline, playing: rootTimeline ? !rootTimeline.paused() : false, soundOn });
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  };

  iframe.addEventListener("load", onLoad);
  iframe.src = url;

  const api = {
    get ready() { return ready; },
    get playing() { return !!rootTimeline && !rootTimeline.paused(); },
    get sound() { return soundOn; },
    play() { if (rootTimeline) { rootTimeline.play(); userPaused = false; emit("state", { ready, hasTimeline: true, playing: true, soundOn }); } },
    pause() { if (rootTimeline) { rootTimeline.pause(); userPaused = true; emit("state", { ready, hasTimeline: true, playing: false, soundOn }); } },
    toggle() { this.playing ? this.pause() : this.play(); },
    restart() { if (rootTimeline) { rootTimeline.restart(); rootTimeline.play(); userPaused = false; emit("state", { ready, hasTimeline: true, playing: true, soundOn }); } },
    seek(t) {
      if (!rootTimeline) return;
      rootTimeline.pause();
      userPaused = true;
      seekExact(rootTimeline, t);
      applyClips(rootTimeline.time());
      applyScenes(rootTimeline.time());
      emit("state", { ready, hasTimeline: true, playing: false, soundOn });
    },
    setSound(on) {
      soundOn = !!on;
      if (!soundOn) audios.forEach((a) => { if (!a.el.paused) a.el.pause(); });
      emit("state", { ready, hasTimeline: !!rootTimeline, playing: this.playing, soundOn });
    },
    on(name, fn) { if (listeners[name]) listeners[name].push(fn); return api; },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      iframe.removeEventListener("load", onLoad);
      audios.forEach((a) => { try { a.el.pause(); } catch { /* ignore */ } });
      iframe.remove();
    },
  };
  return api;
}
