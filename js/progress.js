/* ===== GPLX Việt Nam — progress.js =====
 * Trang "Tiến độ học tập": % hoàn thành, số câu đã học/còn lại, số câu
 * đúng/sai, lịch sử thi thử qua từng lần. Vẽ biểu đồ bằng <canvas> thuần
 * (không phụ thuộc thư viện ngoài) để đảm bảo hoạt động ổn định khi offline.
 */
(function (global) {
  const { $, $$, icon, escapeHtml, fmtTime } = global.GPLX;
  const Q = global.GPLXQuestions;
  const Storage = global.GPLXStorage;

  function drawDonut(canvas, percent, colorVar) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = canvas.clientWidth;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    const cx = size / 2,
      cy = size / 2,
      r = size / 2 - 10;
    const style = getComputedStyle(document.documentElement);
    ctx.clearRect(0, 0, size, size);
    ctx.lineWidth = 14;
    ctx.strokeStyle = style.getPropertyValue("--color-surface-alt").trim() || "#eee";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = style.getPropertyValue(colorVar).trim() || "#0b3d91";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (percent / 100));
    ctx.stroke();
    ctx.fillStyle = style.getPropertyValue("--color-text").trim();
    ctx.font = "700 20px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Math.round(percent) + "%", cx, cy);
  }

  function drawBars(canvas, values, labels, colorVar) {
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    const style = getComputedStyle(document.documentElement);
    const max = Math.max(1, ...values);
    const barW = (w / values.length) * 0.55;
    const gap = (w / values.length) * 0.45;
    ctx.fillStyle = style.getPropertyValue(colorVar).trim() || "#0b3d91";
    ctx.font = "600 10px -apple-system, sans-serif";
    ctx.textAlign = "center";
    values.forEach((v, i) => {
      const x = i * (barW + gap) + gap / 2;
      const barH = (v / max) * (h - 24);
      ctx.fillRect(x, h - barH - 16, barW, barH);
      ctx.fillStyle = style.getPropertyValue("--color-text-muted").trim();
      ctx.fillText(labels[i], x + barW / 2, h - 4);
      ctx.fillStyle = style.getPropertyValue(colorVar).trim() || "#0b3d91";
    });
  }

  function render() {
    const all = Q.all();
    const hocCount = Object.keys(Storage.state.hoc).length;
    const saiCount = Object.keys(Storage.state.sai).length;
    const daTraLoiCount = Storage.soCauDaTraLoi();
    const correctCount = Math.max(0, daTraLoiCount - saiCount);
    const lichSu = Storage.state.lichSuThi;
    const last8 = lichSu.slice(0, 8).reverse();

    $("#app").innerHTML = `
      <div class="section-title">Tiến độ học tập</div>
      <div class="grid grid-2">
        <div class="card" style="text-align:center">
          <canvas class="chart-canvas" id="donut-hoc" style="height:150px"></canvas>
          <div style="margin-top:8px;font-size:13px;font-weight:700">Đã ôn ${hocCount}/${all.length} câu</div>
        </div>
        <div class="card" style="text-align:center">
          <canvas class="chart-canvas" id="donut-dung" style="height:150px"></canvas>
          <div style="margin-top:8px;font-size:13px;font-weight:700">Đúng ${correctCount}/${daTraLoiCount} câu đã trả lời</div>
        </div>
      </div>

      <div class="grid grid-3" style="margin-top:12px;text-align:center">
        <div class="card"><b style="font-size:18px">${all.length - hocCount}</b><div style="font-size:11.5px;color:var(--color-text-muted)">Câu còn lại</div></div>
        <div class="card"><b style="font-size:18px;color:var(--color-wrong)">${saiCount}</b><div style="font-size:11.5px;color:var(--color-text-muted)">Câu đang sai</div></div>
        <div class="card"><b style="font-size:18px">${Math.round((Storage.state.thoiGianHocGiay || 0) / 60)}'</b><div style="font-size:11.5px;color:var(--color-text-muted)">Thời gian học</div></div>
      </div>

      <div class="section-title">Kết quả thi thử qua từng lần</div>
      ${
        last8.length
          ? `<div class="card"><canvas class="chart-canvas" id="bar-exam" style="height:160px"></canvas></div>`
          : `<div class="empty-state"><p>Chưa có lượt thi thử nào để thống kê.</p></div>`
      }

      <div class="section-title">Theo chương</div>
      <div class="card" style="padding:0">
        ${Q.CHUONG_LIST.map((c) => {
          const qs = Q.byChuong(c);
          const learned = qs.filter((q) => Storage.isDaHoc(q.so_cau_goc)).length;
          const pct = qs.length ? Math.round((learned / qs.length) * 100) : 0;
          return `<div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700">
              <span>${escapeHtml(c)}</span><span>${pct}%</span>
            </div>
            <div class="q-progressbar" style="margin:0"><div style="width:${pct}%"></div></div>
          </div>`;
        }).join("")}
      </div>
    `;

    drawDonut($("#donut-hoc"), all.length ? (hocCount / all.length) * 100 : 0, "--color-primary");
    drawDonut($("#donut-dung"), daTraLoiCount ? (correctCount / daTraLoiCount) * 100 : 0, "--color-correct");
    if (last8.length) {
      drawBars(
        $("#bar-exam"),
        last8.map((r) => r.correct),
        last8.map((r, i) => "L" + (lichSu.length - (lichSu.length - last8.length) - i)),
        "--color-accent"
      );
    }
  }

  global.GPLXRouter.register("/tien-do", render);
})(window);
