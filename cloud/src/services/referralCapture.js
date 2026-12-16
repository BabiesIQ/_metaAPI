// First-touch attribution within the current signup browser tab.
// Never grant a discount or trust a referral based on browser state alone.
const KEY = 'iqcloud:referral:v1';
export function normalizeReferral(value) {
 const code = typeof value === 'string' ? value.trim().toLowerCase() : '';
 return /^[a-f0-9]{32}$/.test(code) ? code : '';
}
export function captureReferral(search = window.location.search) {
 const incoming = normalizeReferral(new URLSearchParams(search).get('ref'));
 try {
  const existing = normalizeReferral(sessionStorage.getItem(KEY));
  if (existing) return existing;
  if (incoming) sessionStorage.setItem(KEY,incoming);
 } catch { /* Signup remains available with storage disabled. */ }
 return incoming;
}
export function clearReferral() {
 try { sessionStorage.removeItem(KEY); } catch {}
}

export function referralSignupPath(search='') {
 const code=normalizeReferral(new URLSearchParams(search).get('ref'));
 return code?'/signup?ref='+code:'';
}
export function referralShareLink(code) {
 const valid=normalizeReferral(code);
 return valid?'https://cloud.babiesiq.tech/signup?ref='+valid:'';
}
