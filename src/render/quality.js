// Keeps the game smooth: watches how long frames take and draws less finely on a phone that
// cannot keep up. What it settles on is remembered, so the next visit starts there.
const SAVE = 'secrethelper.quality';
const WINDOW = 80; // frames looked at together
const SLOW = 24; // milliseconds a frame may take on average

export function createQuality(view) {
  const modest = (navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  let tier = modest ? 1 : 2;
  try { const kept = localStorage.getItem(SAVE); if (kept !== null) tier = Math.max(0, Math.min(3, +kept || 0)); } catch { /* private window */ }
  let saver = false;
  let frames = 0;
  let spent = 0;
  let slow = 0;
  view.setQuality(tier);
  return {
    // Battery saver: the plainest drawing, thirty times a second.
    saver(on) {
      saver = on;
      view.setQuality(on ? 0 : tier);
      frames = spent = slow = 0;
    },
    get saving() { return saver; },
    // ms: how long since the last frame, while a mission is being played.
    frame(ms) {
      if (saver || ms > 120) return; // a pause is not a slow frame
      spent += ms;
      if (++frames < WINDOW) return;
      const mean = spent / frames;
      frames = spent = 0;
      slow = mean > SLOW ? slow + 1 : 0;
      if (slow < 2 || tier === 0) return;
      slow = 0;
      tier--;
      view.setQuality(tier);
      try { localStorage.setItem(SAVE, tier); } catch { /* private window */ }
    },
  };
}
