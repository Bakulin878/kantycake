"use strict";

(() => {
  const dsn = document.querySelector('meta[name="sentry-dsn"]')?.content.trim();
  if (!dsn || location.origin !== "https://bakulin878.github.io") return;

  const storefrontScripts = new Set(Array.from(
    document.querySelectorAll("script[data-storefront-script]"), (script) => script.src
  ));
  const messages = {
    checkout: "KantyCake checkout: failed to prepare the order",
    site: "KantyCake: unexpected JavaScript error",
    "script-load": "KantyCake: storefront script failed to load",
  };
  const errorTypes = new Set(["Error", "TypeError", "ReferenceError", "SyntaxError", "RangeError", "URIError", "AggregateError"]);
  let sdkReady;
  let sdkInitialized = false;

  function prepareEvent(event) {
    if (!window.KantyCakeConsent?.allowsDiagnostics()) return null;

    const component = Object.hasOwn(messages, event.tags?.component) ? event.tags.component : "site";
    const exception = event.exception?.values?.[0];
    const frames = (exception?.stacktrace?.frames || [])
      .filter((frame) => storefrontScripts.has(frame.filename))
      .map(({ filename, lineno, colno }) => ({ filename, lineno, colno, in_app: true }));

    // Keep only fixed labels and locations in our code. Exception text, request
    // URLs, browser breadcrumbs and form contents must never reach Sentry.
    return {
      event_id: event.event_id,
      timestamp: event.timestamp,
      platform: "javascript",
      environment: "production",
      level: "error",
      tags: { component },
      exception: {
        values: [{
          type: errorTypes.has(exception?.type) ? exception.type : "Error",
          value: messages[component],
          stacktrace: frames.length ? { frames } : undefined,
        }],
      },
    };
  }

  function loadSdk() {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://browser.sentry-cdn.com/11.29.0/bundle.min.js";
      script.integrity = "sha384-frLXAvCvwNIL0frtKTpL0aS6sK+t3J613xMrP+e7Az1+QpnjZBuwHwxYmB+lIpfu";
      script.crossOrigin = "anonymous";
      script.referrerPolicy = "no-referrer";
      script.addEventListener("load", () => resolve(window.Sentry), { once: true });
      script.addEventListener("error", reject, { once: true });
      document.head.append(script);
    });
  }

  function capture(error, component) {
    if (!window.KantyCakeConsent?.allowsDiagnostics()) return;

    sdkReady ??= loadSdk();
    const exception = error instanceof Error ? error : new Error("KantyCake browser error");
    sdkReady.then((sdk) => {
      if (!window.KantyCakeConsent?.allowsDiagnostics()) return;

      if (!sdkInitialized) {
        sdk.init({ dsn, defaultIntegrations: false, sendDefaultPii: false, sendClientReports: false, beforeSend: prepareEvent });
        sdkInitialized = true;
      }
      sdk.captureException(exception, { tags: { component } });
    }).catch(() => {
      // Blocking the monitoring provider must never interrupt the storefront.
    });
  }

  window.KantyCakeMonitoring = { capture };
  window.addEventListener("error", (event) => {
    if (storefrontScripts.has(event.filename)) capture(event.error, "site");
    if (storefrontScripts.has(event.target?.src)) capture(null, "script-load");
  }, true);
  window.addEventListener("unhandledrejection", (event) => {
    if (event.reason instanceof Error && [...storefrontScripts].some((url) => event.reason.stack?.includes(url))) {
      capture(event.reason, "site");
    }
  });
})();
