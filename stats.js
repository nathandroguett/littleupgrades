// Anonymous visit counting for littleupgrades.com.au (PostHog, EU servers), same set-up as stillhere.au.
// Counts page views only: no clicks, no recordings, nothing typed into the form.
// Query strings are removed from every URL before sending, except utm_ tags.
if (/(^|\.)littleupgrades\.com\.au$/.test(location.hostname)) import("https://cdn.jsdelivr.net/npm/posthog-js@1.449.2/dist/module.js").then(function (m) {
  var posthog = m.default;
  function clean(u) {
    if (typeof u !== "string" || u.indexOf("?") < 0 || !/^https?:/.test(u)) return u;
    try {
      var url = new URL(u), keep = new URLSearchParams();
      url.searchParams.forEach(function (v, k) { if (/^utm_/i.test(k)) keep.set(k, v); });
      var q = keep.toString();
      return url.origin + url.pathname + (q ? "?" + q : "");
    } catch (e) { return u.split("?")[0]; }
  }
  function scrub(o) { if (o) for (var k in o) if (typeof o[k] === "string") o[k] = clean(o[k]); }
  // In-app browsers often send no referrer, so the app is worked out here.
  var ua = navigator.userAgent || "", q = location.search || "", app = "";
  if (/Instagram/i.test(ua) || /[?&]igshid=/.test(q)) app = "instagram";
  else if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) || /[?&]fbclid=/.test(q)) app = "facebook";
  else if (/musical_ly|BytedanceWebview|TikTok/i.test(ua) || /[?&]ttclid=/.test(q)) app = "tiktok";
  else if (/Twitter/i.test(ua) || /[?&]twclid=/.test(q)) app = "x";
  function source(p) {
    if (!p) return;
    var r = p.$referrer || "";
    if (/^https?:\/\/(www\.|mobile\.)?(t\.co|x\.com|twitter\.com)(\/|$)/i.test(r)) { p.$referring_domain = "x.com"; p.app = "x"; }
    if (app) { p.app = app; if (!r || r === "$direct") { p.$referrer = "https://" + app + ".com/"; p.$referring_domain = app + ".com"; } }
  }
  posthog.init("phc_oJKwAAgFgwUHzewX8pcBRj7JP7YFFrEcCK2ACUUn3oyw", {
    api_host: "https://eu.i.posthog.com",
    persistence: "localStorage",
    person_profiles: "identified_only",
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: false,
    capture_dead_clicks: false,
    disable_session_recording: true,
    disable_surveys: true,
    capture_performance: false,
    enable_heatmaps: false,
    advanced_disable_toolbar_metrics: true,
    before_send: function (e) {
      if (!e) return e;
      if (e.event === "$pageview") source(e.properties);
      scrub(e.properties); scrub(e.$set); scrub(e.$set_once);
      if (e.properties) { scrub(e.properties.$set); scrub(e.properties.$set_once); e.properties.site = "littleupgrades"; }
      return e;
    }
  });
}).catch(function () {});
