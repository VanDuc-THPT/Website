/* ===== GPLX Việt Nam — signs.js =====
 * Thư viện biển báo (Chương V) và sa hình (Chương VI), lấy từ chính ngân
 * hàng câu hỏi (mỗi câu có hình ảnh gốc trích từ tài liệu được cung cấp).
 * Ghi chú: đây KHÔNG phải một bộ "biển báo chuẩn" độc lập theo QCVN 41 — mà
 * là các hình ảnh biển báo xuất hiện trong câu hỏi thi, dùng để tra cứu và
 * học theo flashcard. Xem phần "Luật giao thông" để biết nguồn quy chuẩn.
 */
(function (global) {
  const { $, $$, icon, escapeHtml, renderQuestionCard, wireOptionButtons, wireFavoriteButtons } = global.GPLX;
  const Q = global.GPLXQuestions;

  function galleryHtml(list, basePath, emptyMsg) {
    if (!list.length) return `<div class="empty-state"><p>${emptyMsg}</p></div>`;
    return `
      <div class="toolbar">
        <div class="search-box" style="flex:1"><input id="gallery-search" placeholder="Tìm theo số câu hoặc từ khóa…"></div>
        <button class="btn btn-secondary btn-sm" id="btn-flashcard">${icon("layout")} Flashcard</button>
      </div>
      <div class="grid grid-2" id="gallery-grid"></div>
    `;
  }

  function renderGrid(list, basePath) {
    return list
      .map(
        (q) => `
      <a class="card" href="#${basePath}/cau/${q.so_cau_goc}">
        <img src="${q.hinh_anh[0]}" alt="Biển báo câu ${q.so_cau_goc}" loading="lazy" style="border-radius:10px;margin-bottom:8px;background:#fff">
        <b style="font-size:12.5px">Câu ${q.so_cau_goc}</b>
        <div style="font-size:11.5px;color:var(--color-text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${escapeHtml(q.noi_dung)}</div>
      </a>`
      )
      .join("");
  }

  function mountGallery(list, title, emptyMsg, basePath) {
    $("#app").innerHTML = `
      <div class="section-title">${title} <small>${list.length} câu có hình</small></div>
      ${galleryHtml(list, basePath, emptyMsg)}
    `;
    if (!list.length) return;
    const grid = $("#gallery-grid");
    grid.innerHTML = renderGrid(list, basePath);

    $("#gallery-search").addEventListener("input", (e) => {
      const kw = e.target.value.trim();
      const filtered = kw ? Q.search(kw).filter((q) => list.includes(q)) : list;
      grid.innerHTML = renderGrid(filtered, basePath);
    });

    $("#btn-flashcard").addEventListener("click", () => mountFlashcards(list, title, basePath));
  }

  function mountFlashcards(list, title, basePath) {
    let idx = 0;
    let flipped = false;

    function render() {
      const q = list[idx];
      $("#app").innerHTML = `
        <div class="section-title"><a href="${location.hash}" id="exit-flashcard" style="display:flex;gap:8px;align-items:center">${icon("arrowLeft")} ${title} — Flashcard</a><small>${idx + 1}/${list.length}</small></div>
        <div class="card" id="flash-card" style="min-height:360px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:pointer">
          ${
            !flipped
              ? `<img src="${q.hinh_anh[0]}" style="max-height:220px;margin-bottom:14px;background:#fff;border-radius:10px">
                 <span style="font-size:12px;color:var(--color-text-muted)">Chạm để xem câu hỏi &amp; đáp án</span>`
              : `<div class="q-text" style="margin-bottom:10px">${escapeHtml(q.noi_dung)}</div>
                 <div style="text-align:left;width:100%">
                   ${q.dap_an
                     .map(
                       (o) =>
                         `<div class="option locked ${o.nhan === q.dap_an_dung ? "correct" : ""}"><span class="opt-label">${o.nhan}</span><span>${escapeHtml(o.noi_dung)}</span></div>`
                     )
                     .join("")}
                 </div>`
          }
        </div>
        <div class="q-footer-actions">
          <button class="btn btn-secondary" id="flash-prev">${icon("arrowLeft")}</button>
          <button class="btn btn-primary" id="flash-next">Tiếp theo ${icon("arrowRight")}</button>
        </div>
      `;
      $("#flash-card").addEventListener("click", () => {
        flipped = !flipped;
        render();
      });
      $("#flash-prev").addEventListener("click", (e) => {
        e.stopPropagation();
        idx = (idx - 1 + list.length) % list.length;
        flipped = false;
        render();
      });
      $("#flash-next").addEventListener("click", (e) => {
        e.stopPropagation();
        idx = (idx + 1) % list.length;
        flipped = false;
        render();
      });
    }
    render();
  }

  function mountSingle(list, soCau, title) {
    const q = list.find((x) => x.so_cau_goc === Number(soCau));
    if (!q) {
      $("#app").innerHTML = `<div class="empty-state"><p>Không tìm thấy câu ${escapeHtml(soCau)}.</p></div>`;
      return;
    }
    $("#app").innerHTML = `
      <div class="section-title"><a href="#${title === "Biển báo" ? "/bien-bao" : "/sa-hinh"}" style="display:flex;gap:8px;align-items:center">${icon("arrowLeft")} ${title}</a></div>
      <div id="single-slot"></div>
    `;
    const slot = $("#single-slot");
    slot.innerHTML = renderQuestionCard(q, {});
    wireOptionButtons(slot.firstElementChild, q);
    wireFavoriteButtons(slot.firstElementChild);
  }

  global.GPLXRouter.register("/bien-bao", () => {
    const list = Q.byChuong("Chương V. Báo hiệu đường bộ").filter((q) => q.hinh_anh.length);
    mountGallery(list, "Biển báo", "Chưa có dữ liệu hình ảnh biển báo.", "/bien-bao");
  });
  global.GPLXRouter.register("/bien-bao/cau/:soCau", (ctx) => {
    const list = Q.byChuong("Chương V. Báo hiệu đường bộ").filter((q) => q.hinh_anh.length);
    mountSingle(list, ctx.params.soCau, "Biển báo");
  });

  global.GPLXRouter.register("/sa-hinh", () => {
    const list = Q.byChuong("Chương VI. Giải thế sa hình và kỹ năng xử lý tình huống giao thông").filter((q) => q.hinh_anh.length);
    mountGallery(list, "Sa hình", "Chưa có dữ liệu hình ảnh sa hình.", "/sa-hinh");
  });
  global.GPLXRouter.register("/sa-hinh/cau/:soCau", (ctx) => {
    const list = Q.byChuong("Chương VI. Giải thế sa hình và kỹ năng xử lý tình huống giao thông").filter((q) => q.hinh_anh.length);
    mountSingle(list, ctx.params.soCau, "Sa hình");
  });
})(window);
