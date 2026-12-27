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

  function showBanner() {
    const choice = storageFailed ? "" : readChoice();
    close.hidden = !openedFromFooter;
    status.textContent = choice === diagnostics ? "Диагностика включена." :
      choice === essential ? "Диагностика выключена." : "";
    banner.hidden = false;
    settings.setAttribute("aria-expanded", "true");
    if (openedFromFooter) title.focus();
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

    if (storageFailed && choice === diagnostics) {
      status.textContent = "Браузер не сохранил выбор. Диагностика выключена.";
      return;
    }
    hideBanner();
  }

  window.KantyCakeConsent = {
    allowsDiagnostics: () => !storageFailed && readChoice() === diagnostics,
  };

  settings.addEventListener("click", () => {
    openedFromFooter = true;
    showBanner();
  });
  close.addEventListener("click", hideBanner);
  banner.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && openedFromFooter) hideBanner();
  });
  document.getElementById("cookie-essential").addEventListener("click", () => saveChoice(essential));
  document.getElementById("cookie-diagnostics").addEventListener("click", () => saveChoice(diagnostics));

  settings.hidden = false;
  if (!readChoice()) showBanner();
})();
