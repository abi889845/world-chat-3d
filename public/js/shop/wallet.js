// Salinan dompet dari server. Klien tidak pernah menghitung saldo sendiri.
import { api, accountMode, onlineToken } from '../account/storage.js';
import { inventory } from '../inventory/inventory.js';

export const wallet = { data: null, listeners: new Set() };
function apply(d) {
  wallet.data = d;
  inventory.setBought(d.owned);
  wallet.listeners.forEach((f) => f());
  return d;
}
export const isOnline = () => accountMode() === 'online';
export async function loadWallet() { if (isOnline()) await api('wallet', onlineToken()).then(apply).catch(() => {}); }
export const buy = async (item) => apply(await api('wallet/buy', onlineToken(), { item }));

let lastInput = Date.now(), started = false;
export function startHeartbeat() {
  if (started || !isOnline()) return;
  started = true;
  const touch = () => { lastInput = Date.now(); };
  for (const e of ['keydown', 'pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel']) addEventListener(e, touch, { capture: true, passive: true });
  const beat = () => { if (!document.hidden) api('wallet/beat', onlineToken(), { idle: Date.now() - lastInput }).then(apply).catch(() => {}); };
  beat();
  setInterval(beat, 15000);
}
