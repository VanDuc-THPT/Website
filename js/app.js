/* ===== GPLX Việt Nam — app.js =====
 * Khởi tạo ứng dụng, điều hướng, theme, và các hàm dùng chung (helpers).
 */
(function (global) {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function escapeHtml(str) {
    return (str || "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function fmtTime(totalSeconds) {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.max(0, totalSeconds % 60);
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function icon(name, cls) {
    const paths = {
      home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/>',
      sign: '<circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M16 8l-8 8"/>',
      grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
      scale: '<path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-3 7a3 3 0 0 0 6 0z"/><path d="M19 7l-3 7a3 3 0 0 0 6 0z"/>',
      chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
      gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.03.03a2 2 0 1 1-2.83 2.83l-.03-.03a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.03.03a2 2 0 1 1-2.83-2.83l.03-.03A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.03-.03a2 2 0 1 1 2.83-2.83l.03.03c.5.5 1.21.68 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01c.61.35 1.32.17 1.82-.33l.03-.03a2 2 0 1 1 2.83 2.83l-.03.03c-.5.5-.68 1.21-.33 1.82V9c.26.6.82 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1z"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
      flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22V3"/>',
      check: '<path d="M20 6L9 17l-5-5"/>',
      x: '<path d="M18 6L6 18M6 6l12 12"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
      layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
      arrowLeft: '<path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/>',
      arrowRight: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'
    };
    return `<svg class="icon ${cls || ""}" viewBox="0 0 24 24"${name === "star" || name === "flag" ? "" : ' fill="none"'}>${paths[name] || ""}</svg>`;
  }

  const NAV_ITEMS = [
    { path: "/", label: "Trang chủ", icon: "home" },
    { path: "/on-tap", label: "Ôn tập", icon: "book" },
    { path: "/thi-thu", label: "Thi thử", icon: "edit" },
    { path: "/bien-bao", label: "Biển báo", icon: "sign" },
    { path: "/sa-hinh", label: "Sa hình", icon: "grid" },
    { path: "/luat", label: "Luật GT", icon: "scale" },
    { path: "/tien-do", label: "Tiến độ", icon: "chart" },
    { path: "/cai-dat", label: "Cài đặt", icon: "gear" }
  ];
  const BOTTOM_NAV = ["/", "/on-tap", "/thi-thu", "/bien-bao", "/tien-do"];

  function renderNav() {
    const topLinks = $("#topnav-links");
    const bottomNav = $("#bottomnav");
    topLinks.innerHTML = NAV_ITEMS.map(
      (it) => `<a href="#${it.path}" data-path="${it.path}">${it.label}</a>`
    ).join("");
    bottomNav.innerHTML = NAV_ITEMS.filter((it) => BOTTOM_NAV.includes(it.path))
      .map((it) => `<a href="#${it.path}" data-path="${it.path}">${icon(it.icon)}<span>${it.label}</span></a>`)
      .join("");
  }

  function updateActiveNav(path) {
    const top = path.split("/").slice(0, 2).join("/") || "/";
    $$("#topnav-links a, #bottomnav a").forEach((a) => {
      const p = a.dataset.path;
      a.classList.toggle("active", p === "/" ? path === "/" : path.startsWith(p));
    });
  }

  function applyTheme() {
    const t = global.GPLXStorage.state.theme;
    if (t) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    const btn = $("#theme-toggle");
    if (btn) btn.innerHTML = icon(t === "dark" ? "sun" : "moon");
  }

  function toggleTheme() {
    const cur = global.GPLXStorage.state.theme;
    const sysDark = global.matchMedia("(prefers-color-scheme: dark)").matches;
    const effectiveDark = cur ? cur === "dark" : sysDark;
    global.GPLXStorage.setTheme(effectiveDark ? "light" : "dark");
    applyTheme();
  }

  function renderQuestionImages(hinhAnh) {
    if (!hinhAnh || !hinhAnh.length) return "";
    return `<div class="q-images">${hinhAnh
      .map((src) => `<img src="${src}" alt="Hình minh họa câu hỏi" loading="lazy">`)
      .join("")}</div>`;
  }

  function renderOptionLabel(label) {
    return `<span class="opt-label">${label}</span>`;
  }

  /** Dựng HTML 1 thẻ câu hỏi dùng chung cho Ôn tập & xem lại kết quả thi.
   * opts: { showAnswerImmediately, selected, locked, showIndex, totalIndex }
   */
  function renderQuestionCard(q, opts) {
    opts = opts || {};
    const liet = q.diem_liet
      ? `<span class="pill pill-liet">${icon("flag")} Điểm liệt</span>`
      : "";
    const fav = global.GPLXStorage.isYeuThich(q.so_cau_goc);
    return `
      <div class="q-card" data-qid="${q.id}">
        <div class="q-meta">
          <span class="q-number">Câu ${q.so_cau_goc}${opts.totalIndex ? ` / ${opts.totalIndex}` : ""}</span>
          ${liet}
          <button class="iconbtn btn-fav" data-action="toggle-fav" data-qid="${q.so_cau_goc}" title="Đánh dấu yêu thích" style="margin-left:auto">
            ${icon("star")}
          </button>
        </div>
        <div class="q-text">${escapeHtml(q.noi_dung)}</div>
        ${renderQuestionImages(q.hinh_anh)}
        <div class="options" data-correct="${q.dap_an_dung}">
          ${q.dap_an
            .map(
              (o) => `
            <button class="option" data-label="${o.nhan}" data-qid="${q.id}">
              ${renderOptionLabel(o.nhan)}<span>${escapeHtml(o.noi_dung)}</span>
            </button>`
            )
            .join("")}
        </div>
        <div class="explain-slot"></div>
      </div>
      <script></script>
    `.replace("<script></script>", "");
  }

  function wireFavoriteButtons(root) {
    $$(".btn-fav", root).forEach((btn) => {
      const qid = Number(btn.dataset.qid);
      if (global.GPLXStorage.isYeuThich(qid)) btn.classList.add("is-fav"), (btn.style.color = "var(--color-warning)");
      btn.addEventListener("click", () => {
        const now = global.GPLXStorage.toggleYeuThich(qid);
        btn.style.color = now ? "var(--color-warning)" : "";
      });
    });
  }

  /** Gắn sự kiện chọn đáp án cho 1 q-card, gọi callback(isCorrect, label) */
  function wireOptionButtons(card, q, onAnswered) {
    const optsWrap = $(".options", card);
    let answered = false;
    $$(".option", optsWrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const label = btn.dataset.label;
        const isCorrect = label === q.dap_an_dung;
        $$(".option", optsWrap).forEach((b) => {
          b.classList.add("locked");
          b.disabled = true;
          if (b.dataset.label === q.dap_an_dung) b.classList.add("correct");
          else if (b === btn) b.classList.add("wrong");
        });
        const explainSlot = $(".explain-slot", card);
        if (q.giai_thich) {
          explainSlot.innerHTML = `<div class="explain-box ${isCorrect ? "ok" : "bad"}">${escapeHtml(q.giai_thich)}</div>`;
        } else if (!isCorrect) {
          explainSlot.innerHTML = `<div class="explain-box bad">Đáp án đúng là <b>${q.dap_an_dung}</b>. (Nguồn chưa có phần giải thích chi tiết cho câu này.)</div>`;
        } else {
          explainSlot.innerHTML = `<div class="explain-box ok">Chính xác!</div>`;
        }
        global.GPLXStorage.markAnswer(q.so_cau_goc, isCorrect);
        if (typeof onAnswered === "function") onAnswered(isCorrect, label);
      });
    });
  }

  function toast(msg) {
    let el = $("#gplx-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "gplx-toast";
      el.style.cssText =
        "position:fixed;left:50%;bottom:calc(var(--bottom-nav-height) + 16px);transform:translateX(-50%);background:var(--color-text);color:var(--color-bg);padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;z-index:80;opacity:0;transition:opacity .2s;pointer-events:none;max-width:90vw;text-align:center";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.style.opacity = "0"), 1800);
  }

  function openModal(innerHtml) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `<div class="modal-sheet">${innerHtml}</div>`;
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  // ---------------- Home page ----------------
  function renderHome() {
    const hang = global.GPLXStorage.state.hangGPLX;
    const Q = global.GPLXQuestions;
    const total = Q.all().length;
    const hocCount = Object.keys(global.GPLXStorage.state.hoc).length;
    const saiCount = Object.keys(global.GPLXStorage.state.sai).length;
    const examHistory = global.GPLXStorage.state.lichSuThi;
    const lastExam = examHistory[0];

    const recentWrong = Q.wrongQuestions().slice(0, 3);

    $("#app").innerHTML = `
      <div class="hero">
        <h1>Chào bạn 👋</h1>
        <p>Ôn luyện &amp; thi thử lý thuyết GPLX — dữ liệu 249 câu hỏi hạng A1/A, lưu tiến độ ngay trên máy bạn.</p>
        <div class="hero-select">
          <select id="home-hang">
            <option value="A1" ${hang === "A1" ? "selected" : ""}>Hạng A1 (xe ≤125cm³)</option>
            <option value="A" ${hang === "A" ? "selected" : ""}>Hạng A (xe &gt;125cm³)</option>
          </select>
        </div>
      </div>

      <div class="card" style="margin-top:14px">
        <div class="stat-row">
          <div class="stat-box"><b>${total}</b><span>Tổng số câu</span></div>
          <div class="stat-box"><b>${hocCount}</b><span>Đã ôn</span></div>
          <div class="stat-box"><b>${saiCount}</b><span>Còn sai</span></div>
          <div class="stat-box"><b>${examHistory.length}</b><span>Lượt thi thử</span></div>
        </div>
      </div>

      <div class="quick-actions">
        <a class="card" href="#/thi-thu"><span class="icon-wrap">${icon("edit")}</span><b>Thi thử ngay</b><span style="font-size:12px;color:var(--color-text-muted)">Mô phỏng sát hạch thật</span></a>
        <a class="card" href="#/on-tap/toan-bo"><span class="icon-wrap">${icon("book")}</span><b>Ôn 249 câu</b><span style="font-size:12px;color:var(--color-text-muted)">Toàn bộ ngân hàng câu hỏi</span></a>
        <a class="card" href="#/bien-bao"><span class="icon-wrap">${icon("sign")}</span><b>Biển báo</b><span style="font-size:12px;color:var(--color-text-muted)">Tra cứu &amp; flashcard</span></a>
        <a class="card" href="#/on-tap/diem-liet"><span class="icon-wrap">${icon("flag")}</span><b>Câu điểm liệt</b><span style="font-size:12px;color:var(--color-text-muted)">19 câu bắt buộc phải thuộc</span></a>
      </div>

      ${
        lastExam
          ? `<div class="section-title">Lần thi gần nhất</div>
             <a class="card" href="#/thi-thu/ket-qua?id=${lastExam.id}" style="display:flex;justify-content:space-between;align-items:center">
               <div>
                 <b>${lastExam.correct}/${lastExam.total} câu đúng</b>
                 <div style="font-size:12px;color:var(--color-text-muted)">${new Date(lastExam.date).toLocaleString("vi-VN")}</div>
               </div>
               <span class="pill ${lastExam.passed ? "pill-correct" : "pill-liet"}">${lastExam.passed ? "ĐẠT" : "KHÔNG ĐẠT"}</span>
             </a>`
          : ""
      }

      ${
        recentWrong.length
          ? `<div class="section-title">Câu cần ôn lại <small><a href="#/on-tap/sai">Xem tất cả</a></small></div>
             <div class="card" style="padding:0">
               ${recentWrong
                 .map(
                   (q) => `<a class="list-item" href="#/on-tap/cau/${q.so_cau_goc}">
                   <b style="color:var(--color-primary)">#${q.so_cau_goc}</b>
                   <span style="font-size:13px;flex:1">${escapeHtml(q.noi_dung.slice(0, 70))}${q.noi_dung.length > 70 ? "…" : ""}</span>
                 </a>`
                 )
                 .join("")}
             </div>`
          : ""
      }
    `;

    $("#home-hang").addEventListener("change", (e) => {
      global.GPLXStorage.setHang(e.target.value);
      toast("Đã chuyển sang hạng " + e.target.value);
    });
  }

  global.GPLX = {
    $,
    $$,
    escapeHtml,
    fmtTime,
    icon,
    toast,
    openModal,
    renderQuestionCard,
    wireOptionButtons,
    wireFavoriteButtons
  };

  // ---------------- Bootstrap ----------------
  async function boot() {
    renderNav();
    applyTheme();
    $("#theme-toggle").addEventListener("click", toggleTheme);
    $("#nav-toggle-menu")?.addEventListener("click", () => {
      document.body.classList.toggle("menu-open");
    });

    $("#app").innerHTML = `<div class="empty-state">${icon("clock", "")}<p>Đang tải ngân hàng câu hỏi…</p></div>`;

    try {
      await global.GPLXQuestions.load();
    } catch (e) {
      $("#app").innerHTML = `<div class="empty-state"><p>Không tải được dữ liệu câu hỏi.<br>${escapeHtml(e.message)}</p></div>`;
      return;
    }

    global.GPLXRouter.register("/", renderHome);
    global.GPLXRouter.notFound(
      () => `<div class="empty-state"><p>Không tìm thấy trang bạn yêu cầu.</p><a class="btn btn-primary" href="#/">Về trang chủ</a></div>`
    );

    global.addEventListener("gplx:navigated", (e) => updateActiveNav(e.detail.path));
    await global.GPLXRouter.resolve();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})(window);
