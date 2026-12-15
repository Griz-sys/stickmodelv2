# Lead attribution & conversion tracking

## How it works

| Piece | Where |
|---|---|
| GA4 (`G-WNYVYDR25Z`, gtag.js, unchanged) | `app/layout.tsx` |
| Attribution capture (first/last touch) | `lib/analytics/attribution.ts` |
| `generate_lead` event (GA4 + GTM/LinkedIn) | `lib/analytics/tracking.ts` |
| Loads GTM or LinkedIn Insight, captures attribution on every navigation | `components/analytics/AnalyticsProvider.tsx` |
| Runtime tag IDs (public JSON) | `app/api/analytics/config/route.ts` |

**Attribution**: stored in `localStorage["sm_attribution"]` with a 90-day expiry.
- A visit counts as a *touch* if the URL has any of `utm_source/medium/campaign/content/term`, `gclid`, `li_fat_id`, `fbclid`, or the referrer is an external site.
  - With no UTMs, source/medium come from the click ID (`li_fat_id` → linkedin / paid_social, `gclid` → google / cpc, `fbclid` → facebook / social) or from the referrer: search engines → `<engine>` / organic, linkedin.com/lnkd.in → linkedin / organic_social, anything else → `<host>` / referral.
  - PayPal and PayU referrers are ignored because they are payment redirects.
- **First touch** is written once and never overwritten until it expires. A first visit with no signal is recorded as `(direct)` / `(none)`.
- **Last touch** is replaced only by a new campaign or external referral. It is not replaced by a direct visit, internal navigation, a reload of the same campaign URL, or empty UTM parameters.
- The landing page is stored as a path only. The referrer is stored as origin plus path, with the query string removed. Values containing `@` are discarded.

**Lead event**: `trackLead()` is called only after the API responds OK:
- `contact_form`: `/contact`, after `POST /api/contact` succeeds.
- `request_access_form`: `/login?mode=signup`, after the OTP is verified by `POST /api/auth/request-invite`. Sending the OTP does **not** count as a lead.

Event parameters: `form_name`, `lead_source` (`website`), `first_touch_{source,medium,campaign,content,landing_page,referrer}`, `last_touch_{source,medium,campaign,content,landing_page,referrer}`, `submission_timestamp`. No name, email, phone, company or message is sent.

**Routing, chosen so nothing is sent twice:**
- GA4: always sent directly with `gtag('event','generate_lead',…)`, following the existing gtag.js install.
- GTM configured: a `{event:'generate_lead', …}` object is also pushed to `dataLayer`, for LinkedIn and other ad tags **only**. The LinkedIn Insight tag is then not loaded by the app.
- No GTM but a LinkedIn Partner ID set: the app loads the Insight tag and calls `lintrk('track', {conversion_id})`.

**Consent**: the site has no cookie banner or CMP. GA4 already loads unconditionally, and that has not changed. Attribution storage, GTM and LinkedIn are skipped when the browser sends Global Privacy Control. If a CMP is added, gate `hasTrackingConsent()` in `attribution.ts` on it.

## Configuration

Set these in the droplet's `.env` (they are passed through by `docker-compose.yml`), then run `docker compose up -d`. No rebuild is needed because the IDs are read at runtime. All three are optional, and a malformed value is ignored.

| Variable | Format | Example use |
|---|---|---|
| `GTM_CONTAINER_ID` | `GTM-XXXXXXX` | Loads GTM; LinkedIn is then managed in GTM |
| `LINKEDIN_PARTNER_ID` | digits | Direct Insight Tag (only when no GTM) |
| `LINKEDIN_CONVERSION_ID` | digits | Direct LinkedIn conversion (only when no GTM) |

## GTM setup (if `GTM_CONTAINER_ID` is used)

1. **Do not** add a GA4 Google Tag / config tag for `G-WNYVYDR25Z` in GTM. gtag.js already sends page views, so a GTM config tag would double-count them.
2. **Do not** add a GA4 Event tag for `generate_lead`. The app already sends it to GA4.
3. Variables: Data Layer Variables `form_name`, `first_touch_source`, `first_touch_medium`, `first_touch_campaign`, `last_touch_source`, `last_touch_medium`, `last_touch_campaign` (add others as needed).
4. Trigger **Lead – generate_lead**: Custom Event, event name `generate_lead`, condition `form_name` *matches RegEx* `.+`. The condition makes sure only the app's dataLayer object fires it.
5. LinkedIn tags:
   - Insight Tag: use the *LinkedIn Insight* template with the Partner ID, triggered on *Initialization – All Pages*.
   - Conversion: the same template, or a Custom HTML `lintrk('track',{conversion_id: XXXXX})` tag, triggered on **Lead – generate_lead**.
6. In Preview, check that one `generate_lead` submission fires the LinkedIn conversion exactly once.

## GA4 setup

1. Admin → Events → mark `generate_lead` as a **Key event**. It appears after the first one is received.
2. Admin → Custom definitions → create **event-scoped custom dimensions** for `form_name`, `lead_source`, `first_touch_source`, `first_touch_medium`, `first_touch_campaign`, `first_touch_content`, `first_touch_landing_page`, `first_touch_referrer`, `last_touch_source`, `last_touch_medium`, `last_touch_campaign`, `last_touch_content`. Without these, the parameters are collected but do not show in reports.
3. GA4's own session source/medium (from UTMs) is still available for comparison.

## LinkedIn Campaign Manager

1. Account Assets → Insight Tag: get the **Partner ID**.
2. Conversions → create a conversion, method **Event-specific / JavaScript (lintrk)**, to get the **conversion ID**.
3. Either set the two env vars (no GTM) or configure them in GTM (see above).
4. Tag ad URLs, for example: `https://stickmodel.com/?utm_source=linkedin&utm_medium=paid_social&utm_campaign=<campaign>&utm_content=<ad>`
   - Organic posts use `utm_medium=organic_social`.

## Verifying in production

- **Attribution**: open `https://stickmodel.com/?utm_source=linkedin&utm_medium=paid_social&utm_campaign=test&utm_content=ad_01`. In DevTools, go to Application → Local Storage → `sm_attribution`.
- **GA4 DebugView**: turn on debug mode, either with the *Google Analytics Debugger* Chrome extension or by connecting Tag Assistant (tagassistant.google.com) to stickmodel.com. Submit a form, then open Admin → DebugView and check for one `generate_lead` carrying the attribution parameters.
- **Network**: DevTools → Network → filter `collect`. One request should contain `en=generate_lead`.
- **GTM Preview** (Tag Assistant): connect to stickmodel.com, submit a form, select the `generate_lead` event, and check that only the LinkedIn conversion tag fired.
- **LinkedIn**: Campaign Manager → Insight Tag shows "Active" within about 24h. The conversion shows a status once a test lead arrives.
- **Failed submits**: a validation error, API error or wrong OTP must not produce a `generate_lead`.
