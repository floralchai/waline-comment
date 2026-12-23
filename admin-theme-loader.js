/* Load the Tawny Flor admin theme, then the official Waline admin app. */
(() => {
  const theme = document.createElement("link");
  theme.rel = "stylesheet";
  theme.href = "/admin-theme.css";
  theme.dataset.tawnyFlorAdminTheme = "true";
  document.head.append(theme);

  returnToSite();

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

/* Visitors who came here to sign in from one of these sites are sent back to
   it, instead of being left on the profile page. Only these sites ever receive
   the sign-in token. Visiting the admin pages directly is not affected. */
function returnToSite() {
  const SITES = ["https://floralchai.github.io", "https://tawnyflor.neocities.org"];
  const KEY = "tfReturn";

  const allowed = (address) => {
    try {
      const url = new URL(address);
      return SITES.includes(url.origin) ? url : null;
    } catch (error) {
      return null;
    }
  };
  const read = (area, key) => {
    try {
      return window[area].getItem(key);
    } catch (error) {
      return null;
    }
  };

  const params = new URLSearchParams(location.search);

  // Note where the visitor came from before a social sign-in leaves this page.
  if (/\/ui\/(login|register)\/?$/.test(location.pathname)) {
    const page = allowed(params.get("back")) || allowed(params.get("redirect"));
    const site = page || allowed(document.referrer);
    if (site) {
      sessionStorage.setItem(KEY, JSON.stringify({ origin: site.origin, page: page && page.href }));
    }
  }

  const target = JSON.parse(read("sessionStorage", KEY) || "null");
  if (!target || !allowed(target.origin)) return;

  const urlToken = params.get("token");
  let checked = null;

  const timer = setInterval(async () => {
    const token = urlToken || window.TOKEN || read("sessionStorage", "TOKEN") || read("localStorage", "TOKEN");
    if (!token || token === checked || !window.serverURL) return;
    checked = token;

    const result = await fetch(window.serverURL + "token", {
      headers: { Authorization: "Bearer " + token },
    }).then((response) => response.json()).catch(() => null);
    const user = result && result.data;
    if (!user || !user.objectId) return;

    clearInterval(timer);
    sessionStorage.removeItem(KEY);

    if (window.opener) {
      // Opened from the comment box: hand over the sign-in and close.
      window.opener.postMessage({ type: "userInfo", data: { ...user, token, remember: true } }, target.origin);
      setTimeout(() => window.close(), 300);
    } else if (target.page) {
      const back = new URL(target.page);
      back.searchParams.set("token", token);
      location.replace(back.href);
    }
  }, 300);
}
