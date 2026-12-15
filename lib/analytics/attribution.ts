// First/last-touch marketing attribution, stored in first-party localStorage.
// Client-only: every function guards against server rendering.

export type Touch = {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
  gclid: string;
  li_fat_id: string;
  fbclid: string;
  landing_page: string;
  referrer: string;
  timestamp: string;
};

export type Attribution = {
  first_touch: Touch;
  last_touch: Touch;
};

type StoredTouch = Touch & { expires_at: number };
type Stored = { first_touch?: StoredTouch; last_touch?: StoredTouch };

const STORAGE_KEY = "sm_attribution";
const TTL_MS = 90 * 24 * 60 * 60 * 1000; // matches LinkedIn's 90-day conversion window
const MAX_LEN = 100; // GA4 event parameter value limit

// Off-site hops in our own flows (payment providers) must not count as a new referral.
const IGNORED_REFERRERS = ["paypal.com", "payu.in", "payumoney.com"];
const SEARCH_ENGINES = ["google", "bing", "duckduckgo", "yahoo", "ecosia", "baidu", "yandex"];

const isBrowser = () => typeof window !== "undefined";

// Respect the browser's Global Privacy Control signal. There is no consent
// banner/CMP on the site yet; if one is added, gate on its state here.
export function hasTrackingConsent(): boolean {
  if (!isBrowser()) return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true;
}

function clean(value: string | null | undefined): string {
  const v = (value ?? "").trim();
  // Never store anything that looks like an email address.
  if (!v || v.includes("@")) return "";
  return v.slice(0, MAX_LEN);
}

function hostMatches(host: string, domain: string) {
  return host === domain || host.endsWith(`.${domain}`);
}

function referrerTouch(referrer: string): Pick<Touch, "source" | "medium"> | null {
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  if (!host || host === window.location.hostname) return null;
  if (IGNORED_REFERRERS.some((d) => hostMatches(host, d))) return null;

  if (hostMatches(host, "linkedin.com") || host === "lnkd.in") {
    return { source: "linkedin", medium: "organic_social" };
  }
  const engine = SEARCH_ENGINES.find((e) => host.split(".").includes(e));
  if (engine) return { source: engine, medium: "organic" };
  return { source: host.replace(/^www\./, ""), medium: "referral" };
}

// Build the touch represented by the current page load, or null when the visit
// carries no campaign or external-referral signal (internal navigation, direct).
function currentTouch(): Touch | null {
  const params = new URLSearchParams(window.location.search);
  const get = (k: string) => clean(params.get(k));

  const utm = {
    source: get("utm_source"),
    medium: get("utm_medium"),
    campaign: get("utm_campaign"),
    content: get("utm_content"),
    term: get("utm_term"),
  };
  const clickIds = { gclid: get("gclid"), li_fat_id: get("li_fat_id"), fbclid: get("fbclid") };

  const referrer = (() => {
    try {
      const u = new URL(document.referrer);
      return clean(u.origin + u.pathname); // drop query/hash
    } catch {
      return "";
    }
  })();

  const base = {
    ...utm,
    ...clickIds,
    landing_page: clean(window.location.pathname),
    referrer,
    timestamp: new Date().toISOString(),
  };

  const hasUtm = Object.values(utm).some(Boolean);
  const hasClickId = Object.values(clickIds).some(Boolean);

  if (hasUtm || hasClickId) {
    // Fill source/medium from click IDs when UTMs were not tagged.
    if (!base.source) {
      if (clickIds.li_fat_id) base.source = "linkedin";
      else if (clickIds.gclid) base.source = "google";
      else if (clickIds.fbclid) base.source = "facebook";
      else base.source = referrerTouch(document.referrer)?.source ?? "(not set)";
    }
    if (!base.medium) {
      if (clickIds.li_fat_id) base.medium = "paid_social";
      else if (clickIds.gclid) base.medium = "cpc";
      else if (clickIds.fbclid) base.medium = "social";
      else base.medium = "(not set)";
    }
    return base;
  }

  const ref = referrerTouch(document.referrer);
  return ref ? { ...base, ...ref } : null;
}

function directTouch(): Touch {
  return {
    source: "(direct)",
    medium: "(none)",
    campaign: "",
    content: "",
    term: "",
    gclid: "",
    li_fat_id: "",
    fbclid: "",
    landing_page: clean(window.location.pathname),
    referrer: "",
    timestamp: new Date().toISOString(),
  };
}

function read(): Stored {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") as Stored;
    const now = Date.now();
    if (parsed.first_touch && parsed.first_touch.expires_at < now) delete parsed.first_touch;
    if (parsed.last_touch && parsed.last_touch.expires_at < now) delete parsed.last_touch;
    return parsed;
  } catch {
    return {};
  }
}

const sameCampaign = (a: Touch, b: Touch) =>
  (["source", "medium", "campaign", "content", "term", "gclid", "li_fat_id", "fbclid"] as const).every(
    (k) => a[k] === b[k],
  );

const strip = (t: StoredTouch): Touch => {
  const touch: Partial<StoredTouch> = { ...t };
  delete touch.expires_at;
  return touch as Touch;
};

// Call on every page load / client-side navigation.
// - First touch is written once and never overwritten (until it expires).
// - Last touch is replaced only by a new campaign or external referral;
//   direct visits and internal navigation leave it untouched.
// - Reloading a campaign landing page does not create a new touch.
export function captureAttribution(): void {
  if (!isBrowser() || !hasTrackingConsent()) return;
  try {
    const stored = read();
    const touch = currentTouch();
    const expires_at = Date.now() + TTL_MS;

    if (!stored.first_touch) {
      const first = touch ?? directTouch();
      stored.first_touch = { ...first, expires_at };
      stored.last_touch = stored.last_touch ?? { ...first, expires_at };
    } else if (touch && (!stored.last_touch || !sameCampaign(stored.last_touch, touch))) {
      stored.last_touch = { ...touch, expires_at };
    }
    if (!stored.last_touch) stored.last_touch = stored.first_touch;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage unavailable (private mode, quota): attribution is best-effort.
  }
}

export function getAttribution(): Attribution | null {
  if (!isBrowser()) return null;
  const stored = read();
  if (!stored.first_touch || !stored.last_touch) return null;
  return { first_touch: strip(stored.first_touch), last_touch: strip(stored.last_touch) };
}
