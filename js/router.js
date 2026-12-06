/* ===== GPLX Việt Nam — router.js =====
 * Router dựa trên hash (#/...), không cần cấu hình server, chạy tốt trên
 * GitHub Pages (kể cả GitHub Project Pages với đường dẫn con).
 */
(function (global) {
  const routes = [];
  let notFoundHandler = () => "<p>Không tìm thấy trang.</p>";
  let currentCleanup = null;

  function register(pattern, handler) {
    // pattern dạng "/on-tap/:mode" -> regex + tên tham số
    const paramNames = [];
    const regexStr =
      "^" +
      pattern
        .replace(/\/:[^/]+/g, (m) => {
          paramNames.push(m.slice(2));
          return "/([^/]+)";
        })
        .replace(/\//g, "\\/") +
      "$";
    routes.push({ regex: new RegExp(regexStr), paramNames, handler });
  }

  function notFound(handler) {
    notFoundHandler = handler;
  }

  function parseHash() {
    let hash = global.location.hash || "#/";
    hash = hash.replace(/^#/, "");
    if (!hash.startsWith("/")) hash = "/" + hash;
    const [path, queryStr] = hash.split("?");
    const query = {};
    if (queryStr) {
      queryStr.split("&").forEach((pair) => {
        const [k, v] = pair.split("=");
        if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || "");
      });
    }
    return { path: path.replace(/\/+$/, "") || "/", query };
  }

  async function resolve() {
    const { path, query } = parseHash();
    for (const r of routes) {
      const m = path.match(r.regex);
      if (m) {
        const params = {};
        r.paramNames.forEach((name, i) => (params[name] = decodeURIComponent(m[i + 1])));
        if (typeof currentCleanup === "function") {
          try {
            currentCleanup();
          } catch (e) {
            /* no-op */
          }
        }
        currentCleanup = null;
        const ctx = { params, query, path };
        const cleanup = await r.handler(ctx);
        if (typeof cleanup === "function") currentCleanup = cleanup;
        global.dispatchEvent(new CustomEvent("gplx:navigated", { detail: ctx }));
        return;
      }
    }
    document.getElementById("app").innerHTML = notFoundHandler();
  }

  function navigate(path) {
    if (global.location.hash === "#" + path) {
      resolve();
    } else {
      global.location.hash = path;
    }
  }

  global.addEventListener("hashchange", resolve);

  global.GPLXRouter = { register, notFound, resolve, navigate };
})(window);
