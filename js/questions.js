/* ===== GPLX Việt Nam — questions.js =====
 * Nạp và truy vấn ngân hàng câu hỏi. Hiện chỉ có bộ A1/A (249 câu).
 */
(function (global) {
  let dataset = null; // { meta, questions }
  let loadPromise = null;

  function fetchJSON(path) {
    return fetch(path, { cache: "force-cache" }).then((res) => {
      if (!res.ok) throw new Error("Không tải được " + path + " (" + res.status + ")");
      return res.json();
    });
  }

  function load() {
    if (loadPromise) return loadPromise;
    loadPromise = fetchJSON("data/questions-a1-a.json").then((d) => {
      dataset = d;
      return dataset;
    });
    return loadPromise;
  }

  function ensureLoaded() {
    if (!dataset) throw new Error("Ngân hàng câu hỏi chưa được nạp xong.");
    return dataset;
  }

  const CHUONG_LIST = [
    "Chương I. Quy định chung và quy tắc giao thông đường bộ",
    "Chương II. Văn hóa giao thông, đạo đức người lái xe, kỹ năng phòng cháy chữa cháy và cứu hộ cứu nạn",
    "Chương III. Kỹ thuật lái xe",
    "Chương V. Báo hiệu đường bộ",
    "Chương VI. Giải thế sa hình và kỹ năng xử lý tình huống giao thông"
  ];

  function all() {
    return ensureLoaded().questions;
  }

  function byChuong(chuong) {
    return all().filter((q) => q.nhom_kien_thuc === chuong);
  }

  function byId(id) {
    return all().find((q) => q.id === id || q.so_cau_goc === id);
  }

  function lietQuestions() {
    return all().filter((q) => q.diem_liet);
  }

  function withImages() {
    return all().filter((q) => q.hinh_anh && q.hinh_anh.length);
  }

  function search(keyword) {
    const kw = normalize(keyword);
    if (!kw) return [];
    const isNumber = /^\d+$/.test(keyword.trim());
    return all().filter((q) => {
      if (isNumber) return String(q.so_cau_goc) === keyword.trim();
      if (normalize(q.noi_dung).includes(kw)) return true;
      return q.dap_an.some((o) => normalize(o.noi_dung).includes(kw));
    });
  }

  function normalize(s) {
    return (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d");
  }

  function wrongQuestions() {
    const sai = global.GPLXStorage.state.sai;
    return all().filter((q) => sai[q.so_cau_goc]);
  }

  function favoriteQuestions() {
    const yt = global.GPLXStorage.state.yeuThich;
    return all().filter((q) => yt[q.so_cau_goc]);
  }

  function unseenQuestions() {
    const hoc = global.GPLXStorage.state.hoc;
    return all().filter((q) => !hoc[q.so_cau_goc]);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pick(arr, n) {
    return shuffle(arr).slice(0, Math.min(n, arr.length));
  }

  // Cơ cấu đề thi lý thuyết A1/A (xem data/exam-structure.js để biết nguồn & ghi chú)
  function generateExam(mode) {
    const structure = global.GPLX_EXAM_STRUCTURE[mode];
    if (!structure) throw new Error("Không rõ cấu trúc đề: " + mode);

    const byC = {};
    CHUONG_LIST.forEach((c) => (byC[c] = byChuong(c)));

    const used = new Set();
    const result = [];

    // 1. Đảm bảo có đúng số câu điểm liệt yêu cầu (lấy trước)
    const lietPool = shuffle(lietQuestions());
    let lietNeeded = structure.lietCount;
    for (const q of lietPool) {
      if (lietNeeded <= 0) break;
      result.push(q);
      used.add(q.id);
      lietNeeded--;
    }

    // 2. Lấy theo tỉ lệ từng chương
    structure.chuong.forEach(({ ten, soLuong }) => {
      const pool = byC[ten].filter((q) => !used.has(q.id));
      const already = result.filter((q) => q.nhom_kien_thuc === ten).length;
      const need = Math.max(0, soLuong - already);
      const picked = pick(pool, need);
      picked.forEach((q) => used.add(q.id));
      result.push(...picked);
    });

    // 3. Nếu vẫn thiếu (vì trùng điểm liệt), bổ sung ngẫu nhiên từ toàn bộ
    const target = structure.total;
    if (result.length < target) {
      const pool = all().filter((q) => !used.has(q.id));
      const picked = pick(pool, target - result.length);
      picked.forEach((q) => used.add(q.id));
      result.push(...picked);
    }

    return shuffle(result).slice(0, target);
  }

  global.GPLXQuestions = {
    load,
    all,
    byChuong,
    byId,
    lietQuestions,
    withImages,
    search,
    wrongQuestions,
    favoriteQuestions,
    unseenQuestions,
    generateExam,
    shuffle,
    pick,
    CHUONG_LIST,
    get meta() {
      return ensureLoaded().meta;
    }
  };
})(window);
