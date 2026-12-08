// Builds the shared brand end-card block for every reel.
// Output: brand/outro.html (standalone, 1080x1920, 3.4s, audio handled by the parent).
const fs = require("fs");
const path = require("path");
const mark = fs.readFileSync(path.join(__dirname, "mark-parts.html"), "utf8");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
</head>
<body>
<template>
<style>
@font-face { font-family: "Pop"; src: url("./assets/poppins-400.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "Pop"; src: url("./assets/poppins-600.woff2") format("woff2"); font-weight: 600; }
@font-face { font-family: "Pop"; src: url("./assets/poppins-800.woff2") format("woff2"); font-weight: 800; }
#ob-outro { position: absolute; inset: 0; overflow: hidden; background: #070A1A; font-family: "Pop", system-ui, sans-serif; color: #fff; }
#ob-outro *, #ob-outro *::before, #ob-outro *::after { margin: 0; padding: 0; box-sizing: border-box; }
#ob-bg { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, #121C42 0%, #0A0F26 45%, #070A1A 78%); }
.orb { position: absolute; border-radius: 50%; filter: blur(120px); }
#ob-o1 { width: 760px; height: 760px; left: 160px; top: 380px; background: rgba(248,162,58,.22); }
#ob-o2 { width: 680px; height: 680px; left: 280px; top: 540px; background: rgba(238,22,112,.2); }
#ob-tile { position: absolute; left: 280px; top: 296px; width: 520px; height: 544px; border-radius: 122px;
  background: radial-gradient(circle at 50% 38%, #111C45 0%, #0A0F2A 70%, #080C22 100%);
  border: 3px solid rgba(255,255,255,.1);
  box-shadow: 0 50px 100px rgba(0,0,0,.6), 0 0 120px rgba(248,162,58,.22), inset 0 3px 0 rgba(255,255,255,.14), inset 0 -20px 60px rgba(0,0,0,.35); }
#ob-tileShine { position: absolute; inset: 0; border-radius: 122px; overflow: hidden; }
#ob-tileShine i { position: absolute; left: -300px; top: -200px; width: 260px; height: 900px; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.1) 50%, rgba(255,255,255,0)); transform: rotate(22deg); }
#ob-defs { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; }
#ob-mark { position: absolute; left: 431.2px; top: 320.5px; width: 208.3px; height: 504.0px; }
#ob-mark .inner { position: absolute; left: 0; top: 0; width: 248px; height: 600px; transform: scale(0.8400); transform-origin: 0 0; }
#ob-mark .pc { position: absolute; display: block; overflow: visible; transform-origin: 50% 50%; }
#ob-mark .hl { position: absolute; display: block; border-radius: 50%; background: #fff; transform: rotate(var(--a)); transform-origin: 50% 50%; }
#ob-ring { position: absolute; left: 280px; top: 296px; width: 520px; height: 544px; border-radius: 112px; border: 4px solid rgba(255,196,78,.8); opacity: 0; }
#ob-word { position: absolute; left: 0; right: 0; top: 880px; text-align: center; font: 800 92px/1 "Pop"; letter-spacing: -3px; color: #fff; }
#ob-word .l { display: inline-block; line-height: 1; }
#ob-word .dot { color: #FF4D92; }
#ob-word .ui { background: linear-gradient(90deg, #F8A23A, #EE1670); -webkit-background-clip: text; background-clip: text; color: transparent; }
#ob-tag { position: absolute; left: 150px; right: 150px; top: 1000px; text-align: center; font: 600 34px/1.4 "Pop"; color: #FFFFFF; letter-spacing: -.3px; text-shadow: 0 2px 18px rgba(7,10,26,.9), 0 0 2px rgba(7,10,26,.9); }
#ob-tag b { color: #FFC44E; }
#ob-cta { position: absolute; left: 0; right: 0; top: 1138px; display: flex; justify-content: center; }
#ob-cta span { display: inline-flex; align-items: center; gap: 16px; height: 80px; padding: 0 40px; border-radius: 40px; background: rgba(7,10,26,.72); border: 2px solid rgba(255,255,255,.18); color: #fff; font: 600 34px/1 "Pop"; box-shadow: 0 14px 40px rgba(0,0,0,.45); }
#ob-cta span i { width: 14px; height: 14px; border-radius: 50%; background: #F8A23A; box-shadow: 0 0 16px rgba(248,162,58,.9); display: block; }
#ob-spark { position: absolute; width: 30px; height: 30px; }
#ob-spark path { fill: #FFD27A; }
</style>
<div id="ob-outro" data-composition-id="outro" data-width="1080" data-height="1920" data-start="0" data-duration="3.5">
  <div id="ob-bgclip" class="clip" data-start="0" data-duration="3.5" data-track-index="0" style="opacity:0">
    <div id="ob-bg"></div><div class="orb" id="ob-o1"></div><div class="orb" id="ob-o2"></div>
  </div>
  <div id="ob-stageclip" class="clip" data-start="0" data-duration="3.5" data-track-index="1">
    <div id="ob-tile"><div id="ob-tileShine" data-layout-allow-overflow><i></i></div></div>
    <div id="ob-ring"></div>
    <svg id="ob-defs" aria-hidden="true"><defs>
      <linearGradient id="ob-gbean" gradientUnits="userSpaceOnUse" x1="420" y1="240" x2="600" y2="470"><stop offset="0" stop-color="#FFC44E"/><stop offset="0.5" stop-color="#F8A23A"/><stop offset="1" stop-color="#E36E1A"/></linearGradient>
      <linearGradient id="ob-gcomma" gradientUnits="userSpaceOnUse" x1="440" y1="510" x2="580" y2="800"><stop offset="0" stop-color="#FF9A5C"/><stop offset="0.5" stop-color="#FA6A62"/><stop offset="1" stop-color="#EE1670"/></linearGradient>
    </defs></svg>
    <div id="ob-mark" data-layout-allow-overflow><div class="inner">${mark}</div></div>
    <svg id="ob-spark" style="left:0;top:0" viewBox="0 0 24 24"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/></svg>
  </div>
  <div id="ob-textclip" class="clip" data-start="0" data-duration="3.5" data-track-index="2">
    <div id="ob-word" data-layout-allow-occlusion></div>
    <div id="ob-tag">UI animations, built in code.<br><b>Comment "CODE"</b> for the source.</div>
    <div id="ob-cta"><span><i></i>@codebrew.ui</span></div>
  </div>
</div>
<script>
(function(){
  const W = "codebrew.ui";
  const word = document.getElementById("ob-word");
  const letters = [];
  for (const ch of W) {
    const s = document.createElement("span");
    if (ch === ".") { s.className = "l dot"; s.textContent = ch; s.setAttribute("data-layout-allow-occlusion", ""); }
    else if (ch === "u" || ch === "i") { s.className = "l ui"; s.textContent = ch; }
    else { s.className = "l"; s.textContent = ch; }
    word.appendChild(s); letters.push(s);
  }
  // group last two letters ("ui") so they animate as one gradient token
  const ui = [letters[9], letters[10]];
  const L = [letters[0], letters[1], letters[2], letters[3], letters[4], letters[5], letters[6], letters[7], letters[8], ui];

  const tl = gsap.timeline({ paused: true });
  const ir = { immediateRender: false };
  const cx = 540, cy = 568; // tile center

  // initial
  gsap.set("#ob-tile", { transformOrigin: "50% 50%" });
  gsap.set("#ob-mark", { transformOrigin: "50% 50%" });
  gsap.set("#p-comma", { transformOrigin: "60% 20%", opacity: 0, scale: 0.2, rotation: 28, y: -30 });
  gsap.set(".p-bean", { opacity: 0, y: -420, rotation: -14 });
  gsap.set(["#cb-shineB", "#cb-shineC"], { opacity: 0, scale: 0.4 });
  gsap.set(["#cb-shineB2"], { opacity: 0 });
  gsap.set("#ob-tileShine i", { x: 0 });
  gsap.set("#ob-ring", { transformOrigin: "50% 50%" });
  gsap.set("#ob-spark", { opacity: 0, transformOrigin: "50% 50%" });
  gsap.set(L, { opacity: 0, y: 44 });
  gsap.set(["#ob-tag", "#ob-cta"], { opacity: 0, y: 26 });

  // card fades in over the last frame of the scene
  tl.fromTo("#ob-bgclip", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out", ...ir }, 0);

  // ambient
  tl.fromTo("#ob-o1", { x: -40, y: 0 }, { x: 40, y: 30, duration: 3.5, ease: "sine.inOut", ...ir }, 0);
  tl.fromTo("#ob-o2", { x: 40, y: 0 }, { x: -40, y: -30, duration: 3.5, ease: "sine.inOut", ...ir }, 0);

  // 0.00 tile rises
  tl.fromTo("#ob-tile", { y: 40, scale: 0.92, opacity: 1 }, { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "expo.out", ...ir }, 0);
  tl.fromTo("#ob-ring", { opacity: 0.55, scale: 0.9 }, { opacity: 0, scale: 1.18, duration: 0.9, ease: "power2.out", ...ir }, 0.35);

  // 0.30 bean drops and bounces (both halves together)
  tl.fromTo([".p-bean"], { y: -420, opacity: 0, rotation: -14 }, { y: 0, opacity: 1, rotation: 0, duration: 0.65, ease: "bounce.out", ...ir }, 0.1);
  tl.fromTo("#cb-shineB", { opacity: 0, scale: 0.4 }, { opacity: 0.75, scale: 1, duration: 0.35, ease: "back.out(2)", ...ir }, 0.8);
  tl.fromTo("#ob-tile", { scale: 1 }, { scale: 0.985, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.in", ...ir }, 0.82);

  tl.fromTo("#cb-shineB2", { opacity: 0, scale: 0.4 }, { opacity: 0.55, scale: 1, duration: 0.35, ease: "back.out(2)", ...ir }, 0.85);
  // 1.05 comma draws in: scale from the head (top) and the tail swings to rest
  tl.fromTo("#p-comma", { opacity: 0, scale: 0.2, rotation: 28, y: -30 }, { opacity: 1, scale: 1, rotation: 0, y: 0, duration: 0.7, ease: "back.out(1.6)", ...ir }, 0.85);
  tl.fromTo("#cb-shineC", { opacity: 0, scale: 0.4 }, { opacity: 0.6, scale: 1, duration: 0.35, ease: "back.out(2)", ...ir }, 1.2);
  tl.fromTo("#ob-tile", { scale: 1 }, { scale: 0.985, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.in", ...ir }, 1.45);

  // 1.75 light sweep across the tile
  tl.fromTo("#ob-tileShine i", { x: 0 }, { x: 1100, duration: 0.7, ease: "power2.inOut", ...ir }, 1.35);
  tl.fromTo("#ob-spark", { opacity: 0, scale: 0, x: 300, y: 380 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(3)", ...ir }, 1.5);
  tl.fromTo("#ob-spark", { x: 300, y: 380 }, { x: 120, y: 350, duration: 0.5, ease: "power2.out", ...ir }, 2.0);
  tl.fromTo("#ob-spark", { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.2, duration: 0.3, ...ir }, 1.85);

  // 2.05 wordmark cascades
  tl.fromTo(L, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.035, ease: "expo.out", ...ir }, 1.35);
  tl.fromTo("#ob-tag", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", ...ir }, 1.7);
  tl.fromTo("#ob-cta", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", ...ir }, 1.85);

  // 3.2 everything still; final micro pulse on the handle dot
  tl.fromTo("#ob-cta i", { boxShadow: "0 0 10px rgba(248,162,58,.7)" }, { boxShadow: "0 0 26px rgba(248,162,58,1)", duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut", ...ir }, 2.0);

  window.__timelines = window.__timelines || {};
  window.__timelines["outro"] = tl;
})();
</script>
</template>
</body>
</html>
`;
fs.mkdirSync(path.join(__dirname, "out"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "out", "outro.html"), html);
console.log("wrote", html.length);
