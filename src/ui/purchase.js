// The one purchase: "Unlock full game". The first few missions are a free demo.
//
// Three ways it can be bought, chosen when the game starts:
//   store: inside the Android/iOS app, through RevenueCat's Capacitor plugin (see docs/PUBLISHING.md).
//          NOT YET TRIED against a real store: it needs a RevenueCat account, a product and an app build.
//   test:  on this computer (localhost) only, buying just unlocks.
//   none:  the plain web page. The full game is sold in the app stores, so there is nothing to buy here.
//          Exception: the shared play site marks itself as the full game (see freeWeb below).

export const ENTITLEMENT = 'full'; // the RevenueCat entitlement that means "owns the full game"
const KEY = 'secrethelper.owned';

const storage = {
  get() { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } },
  set(on) { try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* private window */ } },
};

const plugin = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Purchases : null;
// Only this computer counts: no address trick (like ?unlock) can make a deployed page hand out the game.
export const local = () => /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname);

// What is bought here: 'store' | 'test' | 'none'.
export const channel = () => (plugin() ? 'store' : local() ? 'test' : 'none');

// The free web build (tools/publish_play.py) adds <meta name="full-game"> so shared players get every mission.
const freeWeb = () => !!document.querySelector('meta[name="full-game"]');

// In the store app the saved flag is only an offline cache: the store's own answer (verify) overrides it.
let owns = freeWeb() || storage.get();
export const owned = () => owns;
function grant() { owns = true; storage.set(true); }

// Ask the store who owns the game, so a hand-edited saved flag cannot unlock anything in the app.
export async function verify() {
  const store = plugin();
  if (!store?.getCustomerInfo) return owns;
  try {
    owns = hasEntitlement(await store.getCustomerInfo());
    storage.set(owns);
  } catch { /* offline: keep the cached answer */ }
  return owns;
}

const hasEntitlement = (info) => !!info?.customerInfo?.entitlements?.active?.[ENTITLEMENT] || !!info?.entitlements?.active?.[ENTITLEMENT];

// The price text from the store ("$3.99"), or '' when it is not known.
export async function price() {
  const store = plugin();
  if (!store) return '';
  try {
    const offerings = await store.getOfferings();
    return offerings?.current?.availablePackages?.[0]?.product?.priceString || '';
  } catch { return ''; }
}

// Returns 'ok' | 'cancelled' | 'unavailable' | 'error'.
export async function buy() {
  const store = plugin();
  if (store) {
    try {
      const offerings = await store.getOfferings();
      const aPackage = offerings?.current?.availablePackages?.[0];
      if (!aPackage) return 'unavailable';
      const result = await store.purchasePackage({ aPackage });
      if (hasEntitlement(result)) { grant(); return 'ok'; }
      return 'error';
    } catch (e) { return e?.userCancelled ? 'cancelled' : 'error'; }
  }
  if (local()) { grant(); return 'ok'; }
  return 'unavailable';
}

// Buying again on a new phone. Returns true if the full game is now owned.
export async function restore() {
  const store = plugin();
  if (store) {
    try {
      const result = await store.restorePurchases();
      if (hasEntitlement(result)) { grant(); return true; }
    } catch { /* fall through */ }
    return owns;
  }
  return owns;
}

// For tests and the browser console: put the game back to the free demo.
export function unlockAll() { owns = true; } // this visit only, never saved
export function reset() { owns = false; storage.set(false); }
