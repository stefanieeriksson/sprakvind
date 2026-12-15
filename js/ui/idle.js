// ui/idle.js: saves battery: decorations that loop for ever (train smoke, clouds, the pet's breathing…) pause after 40 s untouched.
// Any touch, key, scroll or mouse move starts them again where they stopped (her choice, 15 Dec 2026). Only endless
// animations are paused, found by asking the browser, so a new game's decorations are covered too; anything that ends
// by itself (a result card, a train leaving) always plays. Nothing runs while waiting except one timer.
const IDLE_MS = 40000;
let idleAt = performance.now(), // the last touch
  idleT = 0,
  idleAnims = null; // the paused ones, while idle
function idleCheck() {
  const left = idleAt + IDLE_MS - performance.now();
  if (left > 0) {
    idleT = setTimeout(idleCheck, left + 50);
    return;
  }
  idleT = 0;
  idleAnims = (document.getAnimations ? document.getAnimations() : []).filter(
    a => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity
  );
  idleAnims.forEach(a => a.pause());
}
function idleWake() {
  idleAt = performance.now();
  if (idleAnims) {
    // only those still on the page
    idleAnims.forEach(a => a.effect && a.effect.target && a.effect.target.isConnected && a.play());
    idleAnims = null;
  }
  if (!idleT) idleT = setTimeout(idleCheck, IDLE_MS);
}
for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll', 'touchstart'])
  addEventListener(t, idleWake, { passive: true, capture: true });
idleWake();
