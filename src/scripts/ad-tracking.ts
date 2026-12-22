// Port of the theme's ad-tracking.js: when a visitor lands from an ad (gclid,
// rdt_cid or msclkid), the click is registered server-side and the response is
// kept in localStorage as `ad_click_data` (appended to the trial sign-up link).
//
// The endpoint was WordPress admin-ajax (action `set_gclid_local_storage`).
// Set PUBLIC_AD_TRACKING_ENDPOINT to the serverless replacement; see docs/DECISIONS.md.
const ENDPOINT = import.meta.env.PUBLIC_AD_TRACKING_ENDPOINT || 'https://www.desk365.io/wp-admin/admin-ajax.php';

export function initAdTracking() {
  const params = new URLSearchParams(window.location.search);
  const utm_campaign = params.get('utm_campaign') ?? '';
  const utm_source = params.get('utm_source') ?? '';
  for (const key of ['gclid', 'rdt_cid', 'msclkid']) {
    const id = params.get(key);
    // Click ids are short URL-safe tokens; anything else is not forwarded.
    if (!id || !/^[\w.~-]{1,256}$/.test(id)) continue;
    const body = new URLSearchParams({ action: 'set_gclid_local_storage', gclid: id, utm_campaign, utm_source });
    fetch(ENDPOINT, { method: 'POST', body })
      .then((res) => (res.ok ? res.text() : Promise.reject(res.status)))
      .then((text) => {
        // jQuery parsed JSON responses before they were re-serialised; keep that shape.
        let data: unknown = text;
        try {
          data = JSON.parse(text);
        } catch {}
        localStorage.setItem('ad_click_data', JSON.stringify(data));
      })
      .catch(() => {});
  }
}
