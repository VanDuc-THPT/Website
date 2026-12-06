/* ===== GPLX Việt Nam — exam.js =====
 * Hệ thống thi thử: chọn hạng + chế độ cấu trúc đề, sinh đề ngẫu nhiên theo
 * đúng tỉ lệ (xem data/exam-structure.js), đếm giờ, nộp bài, chấm điểm,
 * hiển thị kết quả chi tiết.
 */
(function (global) {
  const { $, $$, icon, escapeHtml, fmtTime, toast, openModal, renderQuestionCard, wireFavoriteButtons } = global.GPLX;
  const Q = global.GPLXQuestions;
  const Storage = global.GPLXStorage;
  const EXAM_KEY = "gplxvn_current_exam_v1";

  function today2027Reached() {
    return new Date() >= new Date("2027-03-01T00:00:00+07:00");
  }

  function saveCurrentExam(exam) {
    localStorage.setItem(EXAM_KEY, JSON.stringify(exam));
  }
  function loadCurrentExam() {
    try {
      const raw = localStorage.getItem(EXAM_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
  function clearCurrentExam() {
    localStorage.removeItem(EXAM_KEY);
  }

  function setupHtml() {
    const hang = Storage.state.hangGPLX;
    const forced2027 = today2027Reached();
    const mode = forced2027 ? "chuan-bi-2027" : Storage.state.examStructureMode;
    const structure = global.GPLX_EXAM_STRUCTURE[mode];
    const passMin = structure.diemDat[hang];

    return `
      <div class="section-title">Thi thử lý thuyết</div>
      <div class="card">
        <label style="font-size:13px;font-weight:700;color:var(--color-text-muted)">Hạng GPLX</label>
        <select id="exam-hang" style="width:100%;margin:8px 0 16px;padding:12px;border-radius:10px;border:1px solid var(--color-border);background:var(--color-surface-alt);color:var(--color-text);font-weight:700">
          <option value="A1" ${hang === "A1" ? "selected" : ""}>Hạng A1 (xe ≤ 125cm³)</option>
          <option value="A" ${hang === "A" ? "selected" : ""}>Hạng A (xe &gt; 125cm³)</option>
        </select>

        <label style="font-size:13px;font-weight:700;color:var(--color-text-muted)">Cơ cấu đề</label>
        <div class="chip-row" style="margin:8px 0 16px" id="mode-chips">
          <button class="chip ${mode === "hien-hanh" ? "active" : ""}" data-mode="hien-hanh" ${forced2027 ? "disabled" : ""}>Hiện hành (25 câu)</button>
          <button class="chip ${mode === "chuan-bi-2027" ? "active" : ""}" data-mode="chuan-bi-2027">Chuẩn bị 2027 (40 câu)</button>
        </div>
        ${
          forced2027
            ? `<div class="banner-warning">Đã qua 01/03/2027 — hệ thống tự động áp dụng cơ cấu đề mới theo Thông tư 108/2026/TT-BCA.</div>`
            : ""
        }
        ${
          mode === "chuan-bi-2027"
            ? `<div class="banner-warning">Tổng số câu / thời gian / điểm đạt là số liệu chính thức (Thông tư 108/2026/TT-BCA). Tỉ lệ số câu theo từng nhóm kiến thức bên dưới chỉ là ước lượng tham khảo, chưa có ma trận chính thức được công bố.</div>`
            : ""
        }

        <div id="structure-info" class="grid grid-3" style="text-align:center;margin-bottom:16px">
          ${structInfoHtml(structure, hang)}
        </div>

        <button class="btn btn-primary btn-block" id="btn-start-exam">Bắt đầu thi thử ${icon("arrowRight")}</button>
      </div>

      <div class="section-title">Lịch sử thi thử</div>
      ${historyListHtml()}
    `;
  }

  function structInfoHtml(structure, hang) {
    return `
      <div class="stat-box"><b>${structure.total}</b><span>Số câu</span></div>
      <div class="stat-box"><b>${structure.thoiGianPhut}'</b><span>Thời gian</span></div>
      <div class="stat-box"><b>${structure.diemDat[hang]}/${structure.tongDiem}</b><span>Điểm đạt</span></div>
    `;
  }

  function historyListHtml() {
    const hist = Storage.state.lichSuThi.slice(0, 10);
    if (!hist.length) return `<div class="empty-state"><p>Chưa có lượt thi thử nào.</p></div>`;
    return `<div class="card" style="padding:0">${hist
      .map(
        (r) => `<a class="list-item" href="#/thi-thu/ket-qua?id=${r.id}">
          <span class="pill ${r.passed ? "pill-correct" : "pill-liet"}">${r.passed ? "ĐẠT" : "TRƯỢT"}</span>
          <div style="flex:1">
            <b style="font-size:13.5px">${r.correct}/${r.total} câu — Hạng ${r.hang}</b>
            <div style="font-size:11.5px;color:var(--color-text-muted)">${new Date(r.date).toLocaleString("vi-VN")}</div>
          </div>
          ${icon("arrowRight")}
        </a>`
      )
      .join("")}</div>`;
  }

  function mountSetup() {
    $("#app").innerHTML = setupHtml();
    $("#exam-hang").addEventListener("change", (e) => {
      Storage.setHang(e.target.value);
      mountSetup();
    });
    $$("#mode-chips .chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        Storage.setExamStructureMode(btn.dataset.mode);
        mountSetup();
      });
    });
    $("#btn-start-exam").addEventListener("click", startExam);
  }

  function startExam() {
    const hang = Storage.state.hangGPLX;
    const mode = today2027Reached() ? "chuan-bi-2027" : Storage.state.examStructureMode;
    const structure = global.GPLX_EXAM_STRUCTURE[mode];
    const questions = Q.generateExam(mode);
    const exam = {
      id: "e" + Date.now(),
      hang,
      mode,
      structureSnapshot: structure,
      questionIds: questions.map((q) => q.id),
      answers: {},
      flagged: {},
      startedAt: Date.now(),
      durationSec: structure.thoiGianPhut * 60,
      submitted: false
    };
    saveCurrentExam(exam);
    global.location.hash = "#/thi-thu/lam-bai";
  }

  // ---------------- Active exam screen ----------------
  let timerInterval = null;

  function mountActiveExam() {
    const exam = loadCurrentExam();
    if (!exam || exam.submitted) {
      global.location.hash = "#/thi-thu";
      return;
    }
    const questions = exam.questionIds.map((id) => Q.all().find((q) => q.id === id)).filter(Boolean);
    let curIdx = 0;

    function remainingSec() {
      const elapsed = Math.floor((Date.now() - exam.startedAt) / 1000);
      return Math.max(0, exam.durationSec - elapsed);
    }

    function render() {
      const q = questions[curIdx];
      $("#app").innerHTML = `
        <div class="exam-header">
          <span class="pill">Hạng ${exam.hang}</span>
          <span id="exam-timer" class="timer">${fmtTime(remainingSec())}</span>
        </div>
        <div id="exam-q-slot"></div>
        <div class="q-footer-actions">
          <button class="btn btn-secondary" id="exam-prev">${icon("arrowLeft")}</button>
          <button class="btn btn-secondary" id="exam-flag">${icon("flag")} ${exam.flagged[q.id] ? "Bỏ đánh dấu" : "Đánh dấu"}</button>
          <button class="btn btn-secondary" id="exam-next">${icon("arrowRight")}</button>
        </div>
        <div class="section-title">Danh sách câu hỏi</div>
        <div class="jumpgrid" id="exam-jumpgrid"></div>
        <button class="btn btn-danger btn-block" id="exam-submit" style="margin-top:18px">Nộp bài</button>
      `;
      renderQuestionSlot(q);
      renderJumpgrid();
      $("#exam-prev").disabled = curIdx === 0;
      $("#exam-next").disabled = curIdx === questions.length - 1;

      $("#exam-prev").onclick = () => {
        curIdx = Math.max(0, curIdx - 1);
        render();
      };
      $("#exam-next").onclick = () => {
        curIdx = Math.min(questions.length - 1, curIdx + 1);
        render();
      };
      $("#exam-flag").onclick = () => {
        if (exam.flagged[q.id]) delete exam.flagged[q.id];
        else exam.flagged[q.id] = true;
        saveCurrentExam(exam);
        render();
      };
      $("#exam-submit").onclick = confirmSubmit;
    }

    function renderQuestionSlot(q) {
      const slot = $("#exam-q-slot");
      const selected = exam.answers[q.id];
      const liet = q.diem_liet ? `<span class="pill pill-liet">${icon("flag")} Điểm liệt</span>` : "";
      slot.innerHTML = `
        <div class="q-card">
          <div class="q-meta"><span class="q-number">Câu ${curIdx + 1} / ${questions.length} (số ${q.so_cau_goc})</span>${liet}</div>
          <div class="q-text">${escapeHtml(q.noi_dung)}</div>
          ${q.hinh_anh && q.hinh_anh.length ? `<div class="q-images">${q.hinh_anh.map((s) => `<img src="${s}" alt="Hình minh họa">`).join("")}</div>` : ""}
          <div class="options">
            ${q.dap_an
              .map(
                (o) => `<button class="option ${selected === o.nhan ? "selected" : ""}" data-label="${o.nhan}">
                <span class="opt-label">${o.nhan}</span><span>${escapeHtml(o.noi_dung)}</span>
              </button>`
              )
              .join("")}
          </div>
        </div>
      `;
      $$(".option", slot).forEach((btn) => {
        btn.addEventListener("click", () => {
          exam.answers[q.id] = btn.dataset.label;
          saveCurrentExam(exam);
          renderQuestionSlot(q);
          renderJumpgrid();
        });
      });
    }

    function renderJumpgrid() {
      const grid = $("#exam-jumpgrid");
      grid.innerHTML = questions
        .map((q, i) => {
          const cls = [
            i === curIdx ? "current" : "",
            exam.answers[q.id] ? "answered" : "",
            exam.flagged[q.id] ? "flagged" : ""
          ]
            .filter(Boolean)
            .join(" ");
          return `<button class="${cls}" data-i="${i}">${i + 1}</button>`;
        })
        .join("");
      $$("button", grid).forEach((b) => {
        b.addEventListener("click", () => {
          curIdx = Number(b.dataset.i);
          render();
        });
      });
    }

    function confirmSubmit() {
      const unanswered = questions.filter((q) => !exam.answers[q.id]).length;
      const body = `
        <h3 style="margin-top:0">Nộp bài thi?</h3>
        <p style="font-size:14px;color:var(--color-text-muted)">
          Bạn đã trả lời ${questions.length - unanswered}/${questions.length} câu.
          ${unanswered ? `Còn <b>${unanswered}</b> câu chưa trả lời.` : "Bạn đã trả lời hết tất cả các câu."}
        </p>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn btn-secondary btn-block" id="cancel-submit">Tiếp tục làm bài</button>
          <button class="btn btn-danger btn-block" id="confirm-submit">Nộp bài</button>
        </div>
      `;
      const modal = openModal(body);
      $("#cancel-submit", modal).onclick = () => modal.remove();
      $("#confirm-submit", modal).onclick = () => {
        modal.remove();
        finishExam(exam, questions, "nop-bai");
      };
    }

    timerInterval = setInterval(() => {
      const r = remainingSec();
      const timerEl = $("#exam-timer");
      if (timerEl) {
        timerEl.textContent = fmtTime(r);
        timerEl.classList.toggle("low", r <= 60);
      }
      if (r <= 0) {
        clearInterval(timerInterval);
        finishExam(exam, questions, "het-gio");
      }
    }, 1000);

    render();
    return () => clearInterval(timerInterval);
  }

  function finishExam(exam, questions, reason) {
    clearInterval(timerInterval);
    const structure = exam.structureSnapshot;
    let correct = 0;
    const wrongIds = [];
    let lietWrong = false;
    questions.forEach((q) => {
      const ans = exam.answers[q.id];
      const isCorrect = ans === q.dap_an_dung;
      if (isCorrect) correct++;
      else {
        wrongIds.push(q.so_cau_goc);
        if (q.diem_liet) lietWrong = true;
      }
    });
    const passMin = structure.diemDat[exam.hang];
    const passed = correct >= passMin && !lietWrong;
    const durationSec = Math.round((Date.now() - exam.startedAt) / 1000);

    const result = {
      id: exam.id,
      date: Date.now(),
      hang: exam.hang,
      mode: exam.mode,
      total: questions.length,
      correct,
      wrong: questions.length - correct,
      unanswered: questions.filter((q) => !exam.answers[q.id]).length,
      wrongIds,
      lietWrong,
      score: correct,
      passMin,
      tongDiem: structure.tongDiem,
      passed,
      durationSec,
      reason,
      answers: exam.answers,
      questionIds: exam.questionIds
    };
    Storage.luuKetQuaThi(result);
    clearCurrentExam();
    global.location.hash = "#/thi-thu/ket-qua?id=" + exam.id;
  }

  function mountResult(ctx) {
    const id = ctx.query.id;
    const result = Storage.state.lichSuThi.find((r) => r.id === id);
    if (!result) {
      $("#app").innerHTML = `<div class="empty-state"><p>Không tìm thấy kết quả thi này.</p></div>`;
      return;
    }
    const questions = result.questionIds.map((qid) => Q.all().find((q) => q.id === qid)).filter(Boolean);

    $("#app").innerHTML = `
      <div class="card result-score">
        <div class="big ${result.passed ? "result-pass" : "result-fail"}">${result.correct}/${result.total}</div>
        <div class="pill ${result.passed ? "pill-correct" : "pill-liet"}" style="margin-top:8px;font-size:14px;padding:6px 16px">
          ${result.passed ? "ĐẠT" : "KHÔNG ĐẠT"}
        </div>
        ${result.lietWrong ? `<div class="banner-warning" style="margin-top:14px">Bạn đã trả lời sai câu điểm liệt — theo quy định, bài thi bị đánh KHÔNG ĐẠT dù tổng điểm có thể đủ.</div>` : ""}
      </div>

      <div class="grid grid-3" style="margin-top:14px;text-align:center">
        <div class="card"><b style="color:var(--color-correct);font-size:18px">${result.correct}</b><div style="font-size:12px;color:var(--color-text-muted)">Câu đúng</div></div>
        <div class="card"><b style="color:var(--color-wrong);font-size:18px">${result.wrong}</b><div style="font-size:12px;color:var(--color-text-muted)">Câu sai</div></div>
        <div class="card"><b style="font-size:18px">${result.unanswered}</b><div style="font-size:12px;color:var(--color-text-muted)">Chưa trả lời</div></div>
      </div>

      <table class="table-simple" style="margin-top:14px">
        <tr><td>Hạng thi</td><td>${result.hang}</td></tr>
        <tr><td>Điểm đạt tối thiểu</td><td>${result.passMin}/${result.tongDiem}</td></tr>
        <tr><td>Thời gian hoàn thành</td><td>${fmtTime(result.durationSec)}</td></tr>
        <tr><td>Lý do kết thúc</td><td>${result.reason === "het-gio" ? "Hết giờ (tự động nộp)" : "Nộp bài"}</td></tr>
        <tr><td>Thời điểm thi</td><td>${new Date(result.date).toLocaleString("vi-VN")}</td></tr>
      </table>

      <div class="q-footer-actions" style="margin:18px 0">
        <button class="btn btn-secondary" id="btn-review">Xem lại chi tiết</button>
        <button class="btn btn-primary" id="btn-retry">Làm đề khác</button>
      </div>

      <div id="review-slot"></div>
    `;

    $("#btn-retry").onclick = () => (global.location.hash = "#/thi-thu");
    $("#btn-review").onclick = () => {
      const slot = $("#review-slot");
      if (slot.innerHTML) {
        slot.innerHTML = "";
        return;
      }
      slot.innerHTML = `<div class="section-title">Chi tiết từng câu</div>` + questions
        .map((q, i) => {
          const ans = result.answers[q.id];
          const isCorrect = ans === q.dap_an_dung;
          return `
          <div class="q-card" style="margin-bottom:12px">
            <div class="q-meta">
              <span class="q-number">Câu ${i + 1} (số ${q.so_cau_goc})</span>
              ${q.diem_liet ? `<span class="pill pill-liet">Điểm liệt</span>` : ""}
              <span class="pill ${isCorrect ? "pill-correct" : "pill-liet"}" style="margin-left:auto">${isCorrect ? "Đúng" : ans ? "Sai" : "Bỏ trống"}</span>
            </div>
            <div class="q-text">${escapeHtml(q.noi_dung)}</div>
            ${q.hinh_anh && q.hinh_anh.length ? `<div class="q-images">${q.hinh_anh.map((s) => `<img src="${s}">`).join("")}</div>` : ""}
            <div class="options">
              ${q.dap_an
                .map((o) => {
                  let cls = "locked";
                  if (o.nhan === q.dap_an_dung) cls += " correct";
                  else if (o.nhan === ans) cls += " wrong";
                  return `<div class="option ${cls}"><span class="opt-label">${o.nhan}</span><span>${escapeHtml(o.noi_dung)}</span></div>`;
                })
                .join("")}
            </div>
          </div>`;
        })
        .join("");
    };
  }

  global.GPLXRouter.register("/thi-thu", mountSetup);
  global.GPLXRouter.register("/thi-thu/lam-bai", mountActiveExam);
  global.GPLXRouter.register("/thi-thu/ket-qua", mountResult);
})(window);
