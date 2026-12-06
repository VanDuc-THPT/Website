/* ===== GPLX Việt Nam — settings.js ===== Trang Cài đặt */
(function (global) {
  const { $, $$, icon, toast, openModal, escapeHtml } = global.GPLX;
  const Storage = global.GPLXStorage;

  function render() {
    const theme = Storage.state.theme; // null | 'light' | 'dark'
    $("#app").innerHTML = `
      <div class="section-title">Cài đặt</div>

      <div class="card">
        <b style="font-size:13.5px">Giao diện</b>
        <div class="chip-row" style="margin-top:10px">
          <button class="chip ${theme === null ? "active" : ""}" data-theme="">Theo hệ thống</button>
          <button class="chip ${theme === "light" ? "active" : ""}" data-theme="light">Sáng</button>
          <button class="chip ${theme === "dark" ? "active" : ""}" data-theme="dark">Tối</button>
        </div>
      </div>

      <div class="section-title" style="margin-top:20px">Dữ liệu</div>
      <div class="card" style="padding:0 16px">
        <div class="toggle-row"><span>Xuất dữ liệu (sao lưu)</span><button class="btn btn-secondary btn-sm" id="btn-export">Tải file JSON</button></div>
        <div class="toggle-row"><span>Nhập dữ liệu (khôi phục)</span><button class="btn btn-secondary btn-sm" id="btn-import">Chọn file…</button></div>
        <div class="toggle-row" style="border-bottom:none"><span>Xóa toàn bộ tiến độ</span><button class="btn btn-danger btn-sm" id="btn-reset">Xóa</button></div>
      </div>
      <input type="file" id="file-import" accept="application/json" style="display:none">

      <div class="section-title" style="margin-top:20px">Nâng cao</div>
      <a class="card" href="#/quan-tri" style="display:flex;justify-content:space-between;align-items:center">
        <div>
          <b style="font-size:13.5px">Trang quản trị ngân hàng câu hỏi</b>
          <div style="font-size:12px;color:var(--color-text-muted);margin-top:2px">Thêm/sửa/xóa câu hỏi, rà soát lỗi dữ liệu, xuất file để cập nhật website (dành cho người quản trị nội dung)</div>
        </div>
        ${icon("arrowRight")}
      </a>

      <div class="section-title" style="margin-top:20px">Thông tin</div>
      <div class="card" style="font-size:13px;line-height:1.7;color:var(--color-text-muted)">
        <p><b style="color:var(--color-text)">GPLX Việt Nam</b> — Hệ thống ôn luyện và thi thử giấy phép lái xe.<br>Phiên bản dữ liệu: bộ 249 câu hỏi hạng A1/A.</p>
        <p>Nguồn câu hỏi: tài liệu nội bộ "Trường dạy lái xe Tân Sơn", chọn lọc từ bộ 600 câu hỏi sát hạch của Bộ Công an. <b>Chưa phải bản gốc chính thức từ Cục CSGT</b> — khuyến nghị đối chiếu lại trước khi sử dụng cho mục đích chính thức.</p>
        <p>Toàn bộ dữ liệu học tập được lưu cục bộ trên thiết bị (localStorage), không gửi lên bất kỳ máy chủ nào. Không yêu cầu đăng nhập.</p>
        <p>Ứng dụng hỗ trợ dùng ngoại tuyến sau lần tải đầu tiên (PWA).</p>
      </div>
    `;

    $$(".chip[data-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.theme || null;
        Storage.setTheme(v);
        if (v) document.documentElement.setAttribute("data-theme", v);
        else document.documentElement.removeAttribute("data-theme");
        render();
      });
    });

    $("#btn-export").addEventListener("click", () => {
      const blob = new Blob([Storage.xuatDuLieu()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gplx-vietnam-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Đã tải file sao lưu");
    });

    $("#btn-import").addEventListener("click", () => $("#file-import").click());
    $("#file-import").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Storage.nhapDuLieu(reader.result);
          toast("Nhập dữ liệu thành công");
          render();
        } catch (err) {
          toast("File không hợp lệ");
        }
      };
      reader.readAsText(file);
    });

    $("#btn-reset").addEventListener("click", () => {
      const modal = openModal(`
        <h3 style="margin-top:0">Xóa toàn bộ tiến độ?</h3>
        <p style="font-size:14px;color:var(--color-text-muted)">Thao tác này sẽ xóa toàn bộ lịch sử học tập, câu sai, câu yêu thích và lịch sử thi thử trên thiết bị này. Không thể hoàn tác.</p>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn btn-secondary btn-block" id="cancel-reset">Hủy</button>
          <button class="btn btn-danger btn-block" id="confirm-reset">Xóa toàn bộ</button>
        </div>
      `);
      $("#cancel-reset", modal).onclick = () => modal.remove();
      $("#confirm-reset", modal).onclick = () => {
        Storage.xoaToanBo();
        modal.remove();
        toast("Đã xóa toàn bộ dữ liệu");
        render();
      };
    });
  }

  global.GPLXRouter.register("/cai-dat", render);
})(window);
