/* ===== GPLX Việt Nam — storage.js =====
 * Lớp lưu trữ cục bộ (localStorage). Không yêu cầu đăng nhập, không gửi dữ liệu
 * lên bất kỳ máy chủ nào — toàn bộ tiến độ nằm trên thiết bị của người dùng.
 */
(function (global) {
  const KEY = "gplxvn_state_v1";

  const DEFAULT_STATE = {
    theme: null, // null = theo hệ thống, "light" | "dark"
    hangGPLX: "A1",
    examStructureMode: "hien-hanh", // "hien-hanh" | "chuan-bi-2027"
    hoc: {}, // { [soCauGoc]: { lastSeen, correctStreak } }
    sai: {}, // { [soCauGoc]: true }
    yeuThich: {}, // { [soCauGoc]: true }
    lichSuThi: [], // [{ id, date, hang, mode, total, correct, wrongIds, lietWrong, score, passMin, passed, durationSec }]
    thoiGianHocGiay: 0,
    mucTieu: null
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(structuredCloneSafe(DEFAULT_STATE), parsed);
    } catch (e) {
      console.warn("Không đọc được dữ liệu đã lưu, dùng mặc định.", e);
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  let state = load();
  let saveTimer = null;

  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) {
        console.error("Không lưu được dữ liệu (có thể bộ nhớ đầy):", e);
      }
    }, 150);
  }

  const Storage = {
    get state() {
      return state;
    },

    setTheme(theme) {
      state.theme = theme;
      persist();
    },

    setHang(hang) {
      state.hangGPLX = hang;
      persist();
    },

    setExamStructureMode(mode) {
      state.examStructureMode = mode;
      persist();
    },

    markSeen(soCauGoc) {
      const entry = state.hoc[soCauGoc] || { lastSeen: null, correctStreak: 0, answered: false };
      entry.lastSeen = Date.now();
      state.hoc[soCauGoc] = entry;
      persist();
    },

    markAnswer(soCauGoc, isCorrect) {
      const entry = state.hoc[soCauGoc] || { lastSeen: null, correctStreak: 0, answered: false };
      entry.lastSeen = Date.now();
      entry.answered = true;
      entry.correctStreak = isCorrect ? (entry.correctStreak || 0) + 1 : 0;
      state.hoc[soCauGoc] = entry;
      if (isCorrect) {
        delete state.sai[soCauGoc];
      } else {
        state.sai[soCauGoc] = true;
      }
      persist();
    },

    soCauDaTraLoi() {
      return Object.values(state.hoc).filter((e) => e.answered).length;
    },

    toggleYeuThich(soCauGoc) {
      if (state.yeuThich[soCauGoc]) delete state.yeuThich[soCauGoc];
      else state.yeuThich[soCauGoc] = true;
      persist();
      return !!state.yeuThich[soCauGoc];
    },
    isYeuThich(soCauGoc) {
      return !!state.yeuThich[soCauGoc];
    },
    isSai(soCauGoc) {
      return !!state.sai[soCauGoc];
    },
    isDaHoc(soCauGoc) {
      return !!state.hoc[soCauGoc];
    },

    addThoiGianHoc(giay) {
      state.thoiGianHocGiay = (state.thoiGianHocGiay || 0) + giay;
      persist();
    },

    luuKetQuaThi(result) {
      state.lichSuThi.unshift(result);
      if (state.lichSuThi.length > 200) state.lichSuThi.length = 200;
      persist();
    },

    setMucTieu(soLuongMoiNgay) {
      state.mucTieu = soLuongMoiNgay;
      persist();
    },

    xuatDuLieu() {
      return JSON.stringify(state, null, 2);
    },

    nhapDuLieu(jsonText) {
      const parsed = JSON.parse(jsonText);
      state = Object.assign(structuredCloneSafe(DEFAULT_STATE), parsed);
      persist();
    },

    xoaToanBo() {
      state = structuredCloneSafe(DEFAULT_STATE);
      persist();
    }
  };

  global.GPLXStorage = Storage;
})(window);
