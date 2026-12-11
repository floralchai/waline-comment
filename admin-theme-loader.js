/* Load the Tawny Flor admin theme, then the official Waline admin app. */
(() => {
  const theme = document.createElement("link");
  theme.rel = "stylesheet";
  theme.href = "/admin-theme.css";
  theme.dataset.tawnyFlorAdminTheme = "true";
  document.head.append(theme);

  const app = document.createElement("script");
  app.src = "https://unpkg.com/@waline/admin";
  app.async = false;

  const current = document.currentScript;
  if (current?.parentNode) {
    current.after(app);
  } else {
    document.body.append(app);
  }
})();
