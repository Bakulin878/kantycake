"use strict";

(() => {
  const name = "kantycake_consent";
  const essential = "v1-essential";
  const diagnostics = "v1-diagnostics";
  const maxAge = 180 * 24 * 60 * 60;
  const path = new URL(".", document.currentScript.src).pathname;
  const banner = document.getElementById("cookie-banner");
  const title = document.getElementById("cookie-title");
  const settings = document.getElementById("cookie-settings");
  const close = document.getElementById("cookie-close");
  const status = document.getElementById("cookie-status");
  let openedFromFooter = false;
  let storageFailed = false;

  function readChoice() {
    try {
      const entry = document.cookie.split(";").map((item) => item.trim())
        .find((item) => item.startsWith(`${name}=`));
      const value = entry?.slice(name.length + 1);
      return value === essential || value === diagnostics ? value : "";
    } catch {
      return "";
    }
  }

  function showChoice() {
    const choice = storageFailed ? "" : readChoice();
    const labels = {
      [diagnostics]: "Диагностика включена.",
      [essential]: "Диагностика выключена.",
    };
    status.textContent = labels[choice] ?? (banner ? "" : "Выбор ещё не сохранён. Диагностика выключена.");
  }

  function showBanner() {
    showChoice();
    close.hidden = !openedFromFooter;
    banner.hidden = false;
    settings.setAttribute("aria-expanded", "true");
    if (openedFromFooter) title.focus({ preventScroll: true });
  }

  function hideBanner() {
    banner.hidden = true;
    settings.setAttribute("aria-expanded", "false");
    if (openedFromFooter) settings.focus();
    openedFromFooter = false;
  }

  function saveChoice(choice) {
    try {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${name}=${choice}; Path=${path}; Max-Age=${maxAge}; SameSite=Lax${secure}`;
      storageFailed = readChoice() !== choice;
    } catch {
      storageFailed = true;
    }

    if (storageFailed && (!banner || choice === diagnostics)) {
      status.textContent = "Браузер не сохранил выбор. Диагностика выключена.";
      return;
    }
    if (banner) hideBanner();
    else showChoice();
  }

  window.KantyCakeConsent = {
    allowsDiagnostics: () => !storageFailed && readChoice() === diagnostics,
  };

  document.getElementById("cookie-essential").addEventListener("click", () => saveChoice(essential));
  document.getElementById("cookie-diagnostics").addEventListener("click", () => saveChoice(diagnostics));

  if (!banner) {
    showChoice();
    document.getElementById("cookie-controls").hidden = false;
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) showChoice();
    });
    return;
  }

  settings.addEventListener("click", () => {
    openedFromFooter = true;
    showBanner();
  });
  close.addEventListener("click", hideBanner);
  banner.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && openedFromFooter) hideBanner();
  });
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    if (openedFromFooter) showChoice();
    else if (readChoice()) hideBanner();
    else showBanner();
  });
  settings.hidden = false;
  if (!readChoice()) showBanner();
})();
