// Lead conversion tracking. Client-only.
//
// GA4 is installed directly with gtag.js in app/layout.tsx, so generate_lead is
// sent to GA4 with gtag() — GTM (when configured) must NOT also send it to GA4.
// The same event is pushed to the dataLayer so GTM can fire LinkedIn (and any
// other ad-platform) conversion tags. Without GTM, the LinkedIn conversion is
// sent directly via lintrk().

import { getAttribution, hasTrackingConsent } from "./attribution";

export type AnalyticsConfig = {
  gtmId: string;
  linkedinPartnerId: string;
  linkedinConversionId: string;
};

export type LeadFormName = "contact_form" | "request_access_form";

type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  lintrk?: (action: string, data: Record<string, unknown>) => void;
};

let config: AnalyticsConfig | null = null;

export function setAnalyticsConfig(c: AnalyticsConfig) {
  config = c;
}

// Call exactly once, from the success branch of a form submission
// (after the API has responded OK). Sends no personal data.
export function trackLead(formName: LeadFormName): void {
  if (typeof window === "undefined") return;
  const w = window as Win;

  const a = getAttribution();
  const ft = a?.first_touch;
  const lt = a?.last_touch;

  const params = {
    form_name: formName,
    lead_source: "website",
    first_touch_source: ft?.source ?? "",
    first_touch_medium: ft?.medium ?? "",
    first_touch_campaign: ft?.campaign ?? "",
    first_touch_content: ft?.content ?? "",
    first_touch_landing_page: ft?.landing_page ?? "",
    first_touch_referrer: ft?.referrer ?? "",
    last_touch_source: lt?.source ?? "",
    last_touch_medium: lt?.medium ?? "",
    last_touch_campaign: lt?.campaign ?? "",
    last_touch_content: lt?.content ?? "",
    last_touch_landing_page: lt?.landing_page ?? "",
    last_touch_referrer: lt?.referrer ?? "",
    submission_timestamp: new Date().toISOString(),
  };

  try {
    // GA4 (existing gtag.js install).
    w.gtag?.("event", "generate_lead", params);

    if (!hasTrackingConsent()) return;

    // GTM listens for this to fire LinkedIn / other conversion tags.
    if (config?.gtmId) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: "generate_lead", ...params });
    } else if (config?.linkedinPartnerId && config.linkedinConversionId) {
      w.lintrk?.("track", { conversion_id: Number(config.linkedinConversionId) });
    }
  } catch {
    // Tracking must never break the form flow.
  }
}
