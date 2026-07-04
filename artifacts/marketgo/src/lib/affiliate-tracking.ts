const STORAGE_KEY = "affiliate_ref";
const CLICK_TRACKED_KEY = "affiliate_ref_tracked_code";

const BASE = (import.meta as any).env?.BASE_URL ?? "/";

function trackClick(code: string) {
  fetch(`${BASE}api/affiliates/track/${encodeURIComponent(code)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "click" }),
  }).catch(() => {});
}

export function captureAffiliateRef() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (!ref) return;

  localStorage.setItem(STORAGE_KEY, ref);

  const lastTracked = sessionStorage.getItem(CLICK_TRACKED_KEY);
  if (lastTracked !== ref) {
    sessionStorage.setItem(CLICK_TRACKED_KEY, ref);
    trackClick(ref);
  }
}

export function getAffiliateRef(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}

export function clearAffiliateRef() {
  localStorage.removeItem(STORAGE_KEY);
}
