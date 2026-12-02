(() => {
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "play-art-theme";
  const root = document.documentElement;
  const sunPath = "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42";
  let themeToggle;
  let iconPath;
  let moonPath;
  let preference;

  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark") preference = stored;
  } catch {
    // Storage can be unavailable when the game is opened as a local file.
  }

  function syncTheme() {
    const theme = preference ?? (systemTheme.matches ? "dark" : "light");
    root.dataset.theme = theme;
    if (themeToggle) {
      const label = theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.title = label;
      iconPath.setAttribute("d", theme === "dark" ? sunPath : moonPath);
    }
  }

  syncTheme();
  systemTheme.addEventListener("change", syncTheme);

  document.addEventListener("DOMContentLoaded", () => {
    themeToggle = document.querySelector("#themeToggle");
    iconPath = themeToggle.querySelector("path");
    moonPath = iconPath.getAttribute("d");
    syncTheme();
    themeToggle.addEventListener("click", () => {
      preference = root.dataset.theme === "dark" ? "light" : "dark";
      syncTheme();
      try {
        window.localStorage.setItem(storageKey, preference);
      } catch {
        // The current page can still switch themes without storage.
      }
    });
  }, { once: true });
})();
