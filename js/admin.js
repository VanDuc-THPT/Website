/* ===== GPLX Việt Nam — admin.js =====
 * Trang "Quản trị dữ liệu" (nâng cao). Vì trang này được lưu trữ tĩnh trên
 * GitHub Pages (không có máy chủ/backend), trang quản trị KHÔNG thể lưu thay
 * đổi trực tiếp lên website công khai. Nó cho phép người quản lý nội dung:
 *   - Xem toàn bộ ngân hàng câu hỏi dưới dạng bảng, tìm kiếm, lọc theo chương
 *   - Thêm / sửa / xóa câu hỏi trên một BẢN NHÁP cục bộ (lưu tạm ở trình
 *     duyệt này, trong localStorage, tách biệt với dữ liệu học tập)
 *   - Tự động rà soát lỗi dữ liệu: câu trùng ID, đáp án đúng không khớp,
 *     thiếu/thừa phương án, nội dung rỗng
 *   - Xuất bản nháp thành file JSON đúng schema để người quản trị tự tải lên
 *     GitHub (thay thế file data/questions-a1-a.json) và deploy lại
 * Đây KHÔNG phải một hệ thống "lưu lên máy chủ" công khai — dữ liệu nháp chỉ
 * tồn tại trên trình duyệt của người đang chỉnh sửa cho đến khi họ xuất file
 * và tự commit lên repository.
 */
(function (global) {
  const { $, $$, icon, escapeHtml, toast, openModal } = global.GPLX;
  const Q = global.GPLXQuestions;

  const DRAFT_KEY = "gplxvn_admin_draft_v1";
  let draft = null; // { meta, questions }
  let editingId = null;

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn("Không đọc được bản nháp quản trị, bắt đầu lại từ dữ liệu gốc.", e);
    }
    return { meta: Q.meta, questions: JSON.parse(JSON.stringify(Q.all())) };
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch (e) {
      toast("Không lưu được bản nháp (bộ nhớ đầy?)");
    }
  }

  function resetDraft() {
    draft = { meta: Q.meta, questions: JSON.parse(JSON.stringify(Q.all())) };
    saveDraft();
  }

  // ---------------- Kiểm tra dữ liệu ----------------
  function validate(list) {
    const errors = [];
    const seenIds = new Map();
    list.forEach((q, idx) => {
      const where = `Câu #${q.so_cau_goc ?? "?"} (dòng ${idx + 1})`;
      if (!q.noi_dung || !q.noi_dung.trim()) errors.push({ q, msg: `${where}: nội dung câu hỏi đang trống.` });
      if (!Array.isArray(q.dap_an) || q.dap_an.length < 2) {
        errors.push({ q, msg: `${where}: cần ít nhất 2 phương án trả lời.` });
      } else {
        const labels = q.dap_an.map((o) => o.nhan);
        const dup = labels.find((l, i) => labels.indexOf(l) !== i);
        if (dup) errors.push({ q, msg: `${where}: trùng ký hiệu phương án "${dup}".` });
        q.dap_an.forEach((o) => {
          if (!o.noi_dung || !o.noi_dung.trim()) errors.push({ q, msg: `${where}: phương án "${o.nhan}" đang trống nội dung.` });
        });
      }
      if (!q.dap_an_dung || !(q.dap_an || []).some((o) => o.nhan === q.dap_an_dung)) {
        errors.push({ q, msg: `${where}: đáp án đúng ("${q.dap_an_dung || "—"}") không khớp phương án nào.` });
      }
      if (!q.nhom_kien_thuc) errors.push({ q, msg: `${where}: chưa gán chương/nhóm kiến thức.` });
      const key = q.id || q.so_cau_goc;
      if (seenIds.has(key)) {
        errors.push({ q, msg: `${where}: trùng ID/số câu với dòng ${seenIds.get(key) + 1}.` });
      } else {
        seenIds.set(key, idx);
      }
    });
    return errors;
  }

  // ---------------- Bảng danh sách ----------------
  function renderTableRows(list) {
    if (!list.length) return `<tr><td colspan="5" style="text-align:center;padding:20px;color:var(--color-text-muted)">Không có câu hỏi nào khớp.</td></tr>`;
    return list
      .map(
        (q) => `
      <tr data-id="${escapeHtml(String(q.id || q.so_cau_goc))}">
        <td>${q.so_cau_goc ?? "—"}</td>
        <td style="max-width:360px;white-space:normal">${escapeHtml((q.noi_dung || "").slice(0, 90))}${(q.noi_dung || "").length > 90 ? "…" : ""}</td>
        <td>${escapeHtml(q.nhom_kien_thuc || "").replace(/^Chương\s*([IVX]+)\..*$/, "Chg. $1")}</td>
        <td style="text-align:center">${q.diem_liet ? icon("flag") : ""}</td>
        <td style="white-space:nowrap">
          <button class="btn btn-secondary btn-sm" data-action="edit">Sửa</button>
          <button class="btn btn-danger btn-sm" data-action="del">Xóa</button>
        </td>
      </tr>`
      )
      .join("");
  }

  function currentFiltered() {
    const kw = ($("#admin-search")?.value || "").trim().toLowerCase();
    const chuong = $("#admin-chuong-filter")?.value || "";
    return draft.questions.filter((q) => {
      if (chuong && q.nhom_kien_thuc !== chuong) return false;
      if (!kw) return true;
      return (
        String(q.so_cau_goc).includes(kw) ||
        (q.noi_dung || "").toLowerCase().includes(kw)
      );
    });
  }

  function refreshTable() {
    $("#admin-tbody").innerHTML = renderTableRows(currentFiltered());
    $("#admin-count").textContent = draft.questions.length;
    wireRowActions();
  }

  function wireRowActions() {
    $$("#admin-tbody tr").forEach((tr) => {
      const id = tr.dataset.id;
      tr.querySelector('[data-action="edit"]').addEventListener("click", () => openEditForm(id));
      tr.querySelector('[data-action="del"]').addEventListener("click", () => {
        const modal = openModal(`
          <h3 style="margin-top:0">Xóa câu hỏi này khỏi bản nháp?</h3>
          <p style="font-size:13.5px;color:var(--color-text-muted)">Thao tác chỉ ảnh hưởng tới bản nháp trên trình duyệt này, chưa ảnh hưởng tới website công khai cho tới khi bạn xuất file và triển khai lại.</p>
          <div style="display:flex;gap:10px;margin-top:16px">
            <button class="btn btn-secondary btn-block" id="cancel-del">Hủy</button>
            <button class="btn btn-danger btn-block" id="confirm-del">Xóa</button>
          </div>`);
        $("#cancel-del", modal).onclick = () => modal.remove();
        $("#confirm-del", modal).onclick = () => {
          draft.questions = draft.questions.filter((q) => String(q.id || q.so_cau_goc) !== id);
          saveDraft();
          modal.remove();
          toast("Đã xóa khỏi bản nháp");
          refreshTable();
          renderValidation();
        };
      });
    });
  }

  // ---------------- Form thêm/sửa ----------------
  function emptyQuestion() {
    const maxNo = draft.questions.reduce((m, q) => Math.max(m, q.so_cau_goc || 0), 0);
    return {
      id: "moi_" + Date.now(),
      so_cau_goc: maxNo + 1,
      noi_dung: "",
      dap_an: [
        { nhan: "1", noi_dung: "" },
        { nhan: "2", noi_dung: "" },
        { nhan: "3", noi_dung: "" }
      ],
      dap_an_dung: "1",
      hinh_anh: [],
      nhom_kien_thuc: Q.CHUONG_LIST[0],
      hang_gplx_ap_dung: ["A1", "A"],
      diem_liet: false,
      giai_thich: null,
      nguon_du_lieu: "Nhập thủ công qua trang quản trị",
      trang_nguon: null
    };
  }

  function openEditForm(id) {
    const q = id ? draft.questions.find((x) => String(x.id || x.so_cau_goc) === id) : emptyQuestion();
    editingId = id;
    mountForm(q);
  }

  function mountForm(q) {
    $("#app").innerHTML = `
      <div class="section-title">
        <a href="#/quan-tri" id="f-back" style="display:flex;gap:8px;align-items:center">${icon("arrowLeft")} ${editingId ? "Sửa câu hỏi #" + q.so_cau_goc : "Thêm câu hỏi mới"}</a>
      </div>
      <div class="card">
        <label class="form-label">Số câu</label>
        <input class="form-input" id="f-socau" type="number" value="${q.so_cau_goc}">

        <label class="form-label" style="margin-top:12px">Chương / nhóm kiến thức</label>
        <select class="form-input" id="f-chuong">
          ${Q.CHUONG_LIST.map((c) => `<option value="${escapeHtml(c)}" ${c === q.nhom_kien_thuc ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
        </select>

        <label class="form-label" style="margin-top:12px">Nội dung câu hỏi</label>
        <textarea class="form-input" id="f-noidung" rows="3">${escapeHtml(q.noi_dung)}</textarea>

        <label class="form-label" style="margin-top:12px">Các phương án trả lời</label>
        <div id="f-options">
          ${q.dap_an
            .map(
              (o, i) => `
            <div class="toggle-row" style="gap:8px;padding:8px 0">
              <input class="form-input" style="width:48px;text-align:center" data-opt-label value="${escapeHtml(o.nhan)}">
              <input class="form-input" style="flex:1" data-opt-text value="${escapeHtml(o.noi_dung)}">
              <button class="iconbtn" data-remove-opt title="Xóa phương án">${icon("x")}</button>
            </div>`
            )
            .join("")}
        </div>
        <button class="btn btn-secondary btn-sm" id="f-add-opt" style="margin-top:6px">+ Thêm phương án</button>

        <label class="form-label" style="margin-top:12px">Ký hiệu đáp án đúng (vd: 1, 2, 3…)</label>
        <input class="form-input" id="f-dapandung" value="${escapeHtml(q.dap_an_dung)}">

        <div class="toggle-row" style="margin-top:12px">
          <span>Câu điểm liệt (sai là trượt toàn bộ bài thi)</span>
          <input type="checkbox" id="f-diemliet" ${q.diem_liet ? "checked" : ""}>
        </div>

        <label class="form-label" style="margin-top:12px">Nguồn dữ liệu (bắt buộc ghi rõ)</label>
        <input class="form-input" id="f-nguon" value="${escapeHtml(q.nguon_du_lieu || "")}">

        <label class="form-label" style="margin-top:12px">Đường dẫn hình ảnh (nếu có, cách nhau bằng dấu phẩy)</label>
        <input class="form-input" id="f-hinhanh" value="${(q.hinh_anh || []).join(", ")}">

        <div style="display:flex;gap:10px;margin-top:18px">
          <button class="btn btn-secondary btn-block" id="f-cancel">Hủy</button>
          <button class="btn btn-primary btn-block" id="f-save">Lưu vào bản nháp</button>
        </div>
      </div>
    `;

    $("#f-back").addEventListener("click", (e) => {
      e.preventDefault();
      render();
    });

    $("#f-add-opt").addEventListener("click", () => {
      const wrap = $("#f-options");
      const n = wrap.children.length + 1;
      const div = document.createElement("div");
      div.className = "toggle-row";
      div.style.cssText = "gap:8px;padding:8px 0";
      div.innerHTML = `
        <input class="form-input" style="width:48px;text-align:center" data-opt-label value="${n}">
        <input class="form-input" style="flex:1" data-opt-text value="">
        <button class="iconbtn" data-remove-opt title="Xóa phương án">${icon("x")}</button>`;
      wrap.appendChild(div);
      wireRemoveOpt(div);
    });

    $$("#f-options > div").forEach(wireRemoveOpt);
    function wireRemoveOpt(div) {
      div.querySelector("[data-remove-opt]").addEventListener("click", () => div.remove());
    }

    $("#f-cancel").addEventListener("click", () => render());

    $("#f-save").addEventListener("click", () => {
      const options = $$("#f-options > div").map((div) => ({
        nhan: div.querySelector("[data-opt-label]").value.trim(),
        noi_dung: div.querySelector("[data-opt-text]").value.trim()
      }));
      const updated = {
        ...q,
        so_cau_goc: Number($("#f-socau").value) || q.so_cau_goc,
        nhom_kien_thuc: $("#f-chuong").value,
        noi_dung: $("#f-noidung").value.trim(),
        dap_an: options,
        dap_an_dung: $("#f-dapandung").value.trim(),
        diem_liet: $("#f-diemliet").checked,
        nguon_du_lieu: $("#f-nguon").value.trim(),
        hinh_anh: $("#f-hinhanh")
          .value.split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      };

      if (editingId) {
        const idx = draft.questions.findIndex((x) => String(x.id || x.so_cau_goc) === editingId);
        draft.questions[idx] = updated;
      } else {
        draft.questions.push(updated);
      }
      saveDraft();
      toast("Đã lưu vào bản nháp");
      render();
    });
  }

  // ---------------- Trang rà soát lỗi ----------------
  function renderValidation() {
    const errors = validate(draft.questions);
    const slot = $("#admin-validation");
    if (!slot) return;
    if (!errors.length) {
      slot.innerHTML = `<div class="card" style="color:var(--color-correct)">${icon("check")} Không phát hiện lỗi dữ liệu nào trong bản nháp (${draft.questions.length} câu).</div>`;
      return;
    }
    slot.innerHTML = `
      <div class="card" style="border:1px solid var(--color-wrong)">
        <b style="color:var(--color-wrong)">${errors.length} vấn đề cần kiểm tra:</b>
        <ul style="margin:10px 0 0;padding-left:20px;font-size:13px;line-height:1.7">
          ${errors.slice(0, 50).map((e) => `<li>${escapeHtml(e.msg)}</li>`).join("")}
        </ul>
        ${errors.length > 50 ? `<p style="font-size:12px;color:var(--color-text-muted)">… và ${errors.length - 50} vấn đề khác.</p>` : ""}
      </div>`;
  }

  // ---------------- Trang chính ----------------
  function render() {
    if (!draft) draft = loadDraft();
    const isDirty = JSON.stringify(draft.questions) !== JSON.stringify(Q.all());

    $("#app").innerHTML = `
      <div class="section-title">Quản trị dữ liệu <small id="admin-count">${draft.questions.length}</small></div>

      <div class="card" style="font-size:13px;line-height:1.6;color:var(--color-text-muted)">
        Trang này chỉnh sửa một <b>bản nháp cục bộ</b> lưu trên trình duyệt này,
        tách biệt với dữ liệu đang hiển thị công khai. GitHub Pages là hosting
        tĩnh, không có máy chủ để lưu thay đổi trực tiếp — sau khi chỉnh sửa,
        hãy bấm <b>"Xuất file dữ liệu"</b> rồi tự thay thế file
        <code>data/questions-a1-a.json</code> trong repository và triển khai lại.
        ${isDirty ? `<div style="margin-top:8px;color:var(--color-warning);font-weight:700">⚠ Bản nháp đang khác với dữ liệu gốc đã tải.</div>` : ""}
      </div>

      <div id="admin-validation" style="margin-top:12px"></div>

      <div class="toolbar" style="margin-top:12px">
        <div class="search-box" style="flex:1"><input id="admin-search" placeholder="Tìm theo số câu hoặc nội dung…"></div>
        <select class="form-input" id="admin-chuong-filter" style="max-width:220px">
          <option value="">Tất cả chương</option>
          ${Q.CHUONG_LIST.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
        </select>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">
        <button class="btn btn-primary btn-sm" id="admin-add">+ Thêm câu hỏi</button>
        <button class="btn btn-secondary btn-sm" id="admin-export">Xuất file dữ liệu (JSON)</button>
        <button class="btn btn-secondary btn-sm" id="admin-import">Nhập file JSON vào nháp</button>
        <button class="btn btn-danger btn-sm" id="admin-reset">Khôi phục nháp = dữ liệu gốc</button>
      </div>
      <input type="file" id="admin-file-import" accept="application/json" style="display:none">

      <div class="card" style="padding:0;overflow:auto">
        <table class="admin-table" style="width:100%;border-collapse:collapse;font-size:12.5px">
          <thead>
            <tr style="text-align:left;border-bottom:1px solid var(--color-border)">
              <th style="padding:8px">Số câu</th>
              <th style="padding:8px">Nội dung</th>
              <th style="padding:8px">Chương</th>
              <th style="padding:8px;text-align:center">Liệt</th>
              <th style="padding:8px">Hành động</th>
            </tr>
          </thead>
          <tbody id="admin-tbody"></tbody>
        </table>
      </div>
    `;

    refreshTable();
    renderValidation();

    $("#admin-search").addEventListener("input", refreshTable);
    $("#admin-chuong-filter").addEventListener("change", refreshTable);
    $("#admin-add").addEventListener("click", () => openEditForm(null));

    $("#admin-export").addEventListener("click", () => {
      const errors = validate(draft.questions);
      const exportObj = {
        meta: { ...draft.meta, tong_so_cau: draft.questions.length },
        questions: draft.questions
      };
      const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "questions-a1-a.json";
      a.click();
      URL.revokeObjectURL(url);
      toast(errors.length ? `Đã xuất file (còn ${errors.length} vấn đề cần kiểm tra)` : "Đã xuất file, không có lỗi");
    });

    $("#admin-import").addEventListener("click", () => $("#admin-file-import").click());
    $("#admin-file-import").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed.questions || !Array.isArray(parsed.questions)) throw new Error("Thiếu mảng questions");
          draft = { meta: parsed.meta || draft.meta, questions: parsed.questions };
          saveDraft();
          toast("Đã nhập file vào bản nháp");
          render();
        } catch (err) {
          toast("File JSON không hợp lệ: " + err.message);
        }
      };
      reader.readAsText(file);
    });

    $("#admin-reset").addEventListener("click", () => {
      const modal = openModal(`
        <h3 style="margin-top:0">Khôi phục bản nháp về đúng dữ liệu gốc?</h3>
        <p style="font-size:13.5px;color:var(--color-text-muted)">Mọi chỉnh sửa trong bản nháp (thêm/sửa/xóa câu hỏi) sẽ mất, không thể hoàn tác.</p>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn btn-secondary btn-block" id="cancel-rs">Hủy</button>
          <button class="btn btn-danger btn-block" id="confirm-rs">Khôi phục</button>
        </div>`);
      $("#cancel-rs", modal).onclick = () => modal.remove();
      $("#confirm-rs", modal).onclick = () => {
        resetDraft();
        modal.remove();
        toast("Đã khôi phục bản nháp");
        render();
      };
    });
  }

  global.GPLXRouter.register("/quan-tri", render);
  global.GPLXRouter.register("/quan-tri/moi", () => {
    if (!draft) draft = loadDraft();
    openEditForm(null);
  });
})(window);
