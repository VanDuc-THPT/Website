/* ===== GPLX Việt Nam — laws.js =====
 * Trang "Luật giao thông mới nhất": tra cứu tóm tắt theo chủ đề.
 */
(function (global) {
  const { $, escapeHtml, icon } = global.GPLX;

  function render() {
    const items = global.GPLX_LEGAL_CONTENT || [];
    $("#app").innerHTML = `
      <div class="section-title">Luật giao thông mới nhất</div>
      <div class="banner-warning">
        Đây là bản TÓM TẮT để tra cứu nhanh, không thay thế văn bản pháp luật gốc.
        Mục "mẹo ghi nhớ khi thi" (nếu có) được tách riêng khỏi phần quy định pháp luật.
        Luôn đối chiếu với văn bản chính thức tại <b>vbpl.vn</b> hoặc <b>csgt.vn</b> khi cần căn cứ pháp lý chính xác.
      </div>
      <div class="card" style="padding:0 16px">
        ${items
          .map(
            (it) => `
          <details class="law-item">
            <summary>${escapeHtml(it.tieuDe)} ${icon("arrowRight")}</summary>
            <div class="law-body">
              <p><b>Tóm tắt dễ hiểu:</b> ${escapeHtml(it.tomTat)}</p>
              <p><b>Quy định pháp luật:</b> ${escapeHtml(it.quyDinh)}</p>
              ${it.meo ? `<p><b>Mẹo ghi nhớ khi thi</b> (không phải quy định pháp luật): ${escapeHtml(it.meo)}</p>` : ""}
              <div class="law-meta">
                <span>📄 ${escapeHtml(it.vanBan)}</span>
                <span>📅 Hiệu lực: ${escapeHtml(it.hieuLuc)}</span>
              </div>
              ${
                it.nguon && it.nguon.length
                  ? `<div class="law-meta">Nguồn: ${it.nguon.map((n) => `<a href="${n.url}" target="_blank" rel="noopener" style="color:var(--color-primary);text-decoration:underline">${escapeHtml(n.ten)}</a>`).join(", ")}</div>`
                  : ""
              }
            </div>
          </details>`
          )
          .join("")}
      </div>
    `;
  }

  global.GPLXRouter.register("/luat", render);
})(window);
