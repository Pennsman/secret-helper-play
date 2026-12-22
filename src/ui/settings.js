// Choices that are remembered on this phone, and the small buzz a phone gives in the hand.
const SAVE = 'secrethelper.settings';
export const settings = { buzz: true, saver: false, lefty: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SAVE))); } catch { /* first visit */ }

export function toggle(name) {
  settings[name] = !settings[name];
  try { localStorage.setItem(SAVE, JSON.stringify(settings)); } catch { /* private window */ }
}

const BUZZ = { tap: 8, pick: 14, step: [12, 40, 12], done: [18, 50, 30], seen: 45, caught: [60, 60, 120], win: [20, 60, 20, 60, 60] };
export function buzz(kind) {
  if (!settings.buzz) return;
  const haptics = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins?.Haptics;
  try {
    if (haptics) haptics.impact({ style: kind === 'caught' || kind === 'win' ? 'HEAVY' : kind === 'tap' ? 'LIGHT' : 'MEDIUM' });
    // Browsers complain if asked before the first touch.
    else if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(BUZZ[kind] || 10);
  } catch { /* no motor in this one */ }
}
