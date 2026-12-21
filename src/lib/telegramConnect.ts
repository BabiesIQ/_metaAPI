const pendingKey = "babiesiq:music:telegram-link";
const maxAge = 5 * 60 * 1000;

export function isTelegramConnectToken(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/i.test(value);
}

export function savePendingTelegramConnect(token: string) {
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify({ token, expiresAt: Date.now() + maxAge }));
  } catch {
    // Sign-in can continue if the browser blocks session storage.
  }
}

export function getPendingTelegramConnect(): string | null {
  try {
    const value = sessionStorage.getItem(pendingKey);
    if (!value) return null;
    const pending = JSON.parse(value);
    if (isTelegramConnectToken(pending.token) && pending.expiresAt > Date.now()) return pending.token;
    clearPendingTelegramConnect();
  } catch {
    // A missing or invalid pending link should leave the dashboard available.
  }
  return null;
}

export function clearPendingTelegramConnect() {
  try {
    sessionStorage.removeItem(pendingKey);
  } catch {
    // Expired links are rejected by the API.
  }
}
