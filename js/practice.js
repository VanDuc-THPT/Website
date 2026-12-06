/* ===== GPLX Việt Nam — practice.js =====
 * Hệ thống ôn tập: toàn bộ, theo chương, điểm liệt, câu sai, yêu thích,
 * chưa học, có hình ảnh, tìm kiếm theo số câu/từ khóa.
 */
(function (global) {
  const { $, $$, icon, escapeHtml, renderQuestionCard, wireOptionButtons, wireFavoriteButtons, toast } = global.GPLX;
  const Q = global.GPLXQuestions;
  const Storage = global.GPLXStorage;

  const MODES = [
    { key: "toan-bo", label: "Toàn bộ 249 câu", icon: "book", get: () => Q.all() },
    { key: "diem-liet", label: "Câu điểm liệt", icon: "flag", get: () => Q.lietQuestions(), warn: "Trả lời sai 1 trong các câu này khi THI THẬT sẽ bị đánh trượt ngay, bất kể tổng điểm." },
    { key: "sai", label: "Câu đã trả lời sai", icon: "x", get: () => Q.wrongQuestions() },
    { key: "chua-hoc", label: "Câu chưa ôn", icon: "clock", get: () => Q.unseenQuestions() },
    { key: "yeu-thich", label: "Câu đã đánh dấu", icon: "star", get: () => Q.favoriteQuestions() },
    { key: "hinh-anh", label: "Câu có hình ảnh", icon: "image", get: () => Q.withImages() }
  ];

  function hubHtml() {
    const chuongCards = Q.CHUONG_LIST.map((c) => {
      const qs = Q.byChuong(c);
      const learned = qs.filter((q) => Storage.isDaHoc(q.so_cau_goc)).length;
      return `<a class="card" href="#/on-tap/chuong/${encodeURIComponent(c)}">
        <b style="font-size:13.5px">${escapeHtml(c)}</b>
        <div class="q-progressbar" style="margin-top:10px"><div style="width:${qs.length ? (learned / qs.length) * 100 : 0}%"></div></div>
        <span style="font-size:12px;color:var(--color-text-muted)">${learned}/${qs.length} câu đã ôn</span>
      </a>`;
    }).join("");

    const modeCards = MODES.map((m) => {
      const n = m.get().length;
      return `<a class="card" href="#/on-tap/${m.key}" style="display:flex;align-items:center;gap:12px">
        <span class="icon-wrap">${icon(m.icon)}</span>
        <div style="flex:1"><b style="font-size:13.5px">${m.label}</b><div style="font-size:12px;color:var(--color-text-muted)">${n} câu</div></div>
        ${icon("arrowRight")}
      </a>`;
    }).join("");

    return `
      <div class="section-title">Ôn tập</div>
      <div class="search-box">
        ${icon("search")}
        <input id="search-input" placeholder="Tìm theo số câu hoặc từ khóa…" />
      </div>
      <div id="search-results"></div>

      <div class="section-title">Theo mục tiêu</div>
      <div class="card" style="padding:0;display:flex;flex-direction:column">${modeCards.replace(/<\/a>/g, "</a>")}</div>

      <div class="section-title">Theo chương</div>
      <div class="grid grid-2">${chuongCards}</div>
    `;
  }

  function wireHub() {
    const input = $("#search-input");
    const resultsEl = $("#search-results");
    input.addEventListener("input", () => {
      const kw = input.value.trim();
      if (!kw) {
        resultsEl.innerHTML = "";
        return;
      }
      const results = Q.search(kw).slice(0, 30);
      if (!results.length) {
        resultsEl.innerHTML = `<p style="color:var(--color-text-muted);font-size:13px;padding:10px 2px">Không tìm thấy câu hỏi phù hợp.</p>`;
        return;
      }
      resultsEl.innerHTML = `<div class="card" style="padding:0;margin-bottom:16px">${results
        .map(
          (q) => `<a class="list-item" href="#/on-tap/cau/${q.so_cau_goc}">
            <b style="color:var(--color-primary);flex:none">#${q.so_cau_goc}</b>
            <span style="font-size:13px">${escapeHtml(q.noi_dung.slice(0, 80))}${q.noi_dung.length > 80 ? "…" : ""}</span>
          </a>`
        )
        .join("")}</div>`;
    });
  }

  function sessionHtml(list, title, opts) {
    opts = opts || {};
    if (!list.length) {
      return `
        <div class="section-title"><a href="#/on-tap" style="display:flex;gap:8px;align-items:center">${icon("arrowLeft")} ${title}</a></div>
        <div class="empty-state">${icon("check")}<p>Không có câu hỏi nào trong mục này.${opts.emptyHint ? "<br>" + opts.emptyHint : ""}</p></div>
      `;
    }
    return `
      <div class="section-title">
        <a href="#/on-tap" style="display:flex;gap:8px;align-items:center">${icon("arrowLeft")} ${title}</a>
        <small id="practice-counter">1 / ${list.length}</small>
      </div>
      ${opts.warn ? `<div class="banner-warning">${opts.warn}</div>` : ""}
      <div class="q-progressbar"><div id="practice-progress" style="width:${100 / list.length}%"></div></div>
      <div id="practice-slot"></div>
      <div class="q-footer-actions">
        <button class="btn btn-secondary" id="practice-prev">${icon("arrowLeft")} Câu trước</button>
        <button class="btn btn-primary" id="practice-next">Câu tiếp theo ${icon("arrowRight")}</button>
      </div>
    `;
  }

  function mountSession(list, title, opts) {
    const app = $("#app");
    app.innerHTML = sessionHtml(list, title, opts || {});
    if (!list.length) return;

    let idx = opts && opts.startIndex ? opts.startIndex : 0;

    function renderCurrent() {
      const q = list[idx];
      Storage.markSeen(q.so_cau_goc);
      const slot = $("#practice-slot");
      slot.innerHTML = renderQuestionCard(q, { totalIndex: list.length });
      const card = slot.firstElementChild;
      wireOptionButtons(card, q);
      wireFavoriteButtons(card);
      $("#practice-counter").textContent = `${idx + 1} / ${list.length}`;
      $("#practice-progress").style.width = ((idx + 1) / list.length) * 100 + "%";
      $("#practice-prev").disabled = idx === 0;
      $("#practice-next").textContent = idx === list.length - 1 ? "Hoàn thành" : "";
      $("#practice-next").innerHTML = idx === list.length - 1 ? `Hoàn thành ${icon("check")}` : `Câu tiếp theo ${icon("arrowRight")}`;
    }

    $("#practice-prev").addEventListener("click", () => {
      if (idx > 0) {
        idx--;
        renderCurrent();
      }
    });
    $("#practice-next").addEventListener("click", () => {
      if (idx < list.length - 1) {
        idx++;
        renderCurrent();
      } else {
        global.location.hash = "#/on-tap";
        toast("Bạn đã ôn xong " + list.length + " câu 🎉");
      }
    });

    renderCurrent();
    return () => {}; // cleanup noop
  }

  global.GPLXRouter.register("/on-tap", () => {
    $("#app").innerHTML = hubHtml();
    wireHub();
  });

  MODES.forEach((m) => {
    global.GPLXRouter.register("/on-tap/" + m.key, () => {
      mountSession(global.GPLXQuestions.shuffle(m.get()), m.label, { warn: m.warn });
    });
  });

  global.GPLXRouter.register("/on-tap/chuong/:ten", (ctx) => {
    const ten = ctx.params.ten;
    mountSession(Q.byChuong(ten), ten);
  });

  global.GPLXRouter.register("/on-tap/cau/:soCau", (ctx) => {
    const q = Q.byId(Number(ctx.params.soCau));
    if (!q) {
      $("#app").innerHTML = `<div class="empty-state"><p>Không tìm thấy câu hỏi số ${escapeHtml(ctx.params.soCau)}.</p></div>`;
      return;
    }
    mountSession([q], "Câu " + q.so_cau_goc);
  });
})(window);
