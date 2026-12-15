"use client";

// Captures marketing attribution on every navigation and loads the optional
// GTM / LinkedIn Insight tags. GA4 itself stays in app/layout.tsx (unchanged).

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { captureAttribution, hasTrackingConsent } from "@/lib/analytics/attribution";
import { setAnalyticsConfig, type AnalyticsConfig } from "@/lib/analytics/tracking";

export function AnalyticsProvider() {
  const pathname = usePathname();
  const [config, setConfig] = useState<AnalyticsConfig | null>(null);

  useEffect(() => {
    fetch("/api/analytics/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((c: AnalyticsConfig | null) => {
        if (!c) return;
        setAnalyticsConfig(c);
        // Third-party tags load only with consent.
        if (hasTrackingConsent()) setConfig(c);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  if (!config) return null;

  // With GTM configured, LinkedIn Insight is deployed through GTM, not here.
  if (config.gtmId) {
    return (
      <Script id="gtm-loader" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${config.gtmId}');`}
      </Script>
    );
  }

  if (config.linkedinPartnerId) {
    return (
      <Script id="linkedin-insight" strategy="afterInteractive">
        {`window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];
if(window._linkedin_data_partner_ids.indexOf("${config.linkedinPartnerId}")===-1){window._linkedin_data_partner_ids.push("${config.linkedinPartnerId}");}
(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}
if(document.getElementById("li-insight-js"))return;
var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.id="li-insight-js";b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})(window.lintrk);`}
      </Script>
    );
  }

  return null;
}
