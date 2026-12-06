/* ===== GPLX Việt Nam — exam-structure.js =====
 * Cấu trúc đề thi lý thuyết hạng A1, A.
 *
 * "hien-hanh" (đang áp dụng, theo Thông tư 12/2025/TT-BCA và văn bản sửa đổi,
 * còn hiệu lực đến hết 28/02/2027):
 *   - A1: 25 câu / 19 phút / đạt tối thiểu 21/25 điểm, có 1 câu điểm liệt.
 *   - A : 25 câu / 19 phút / đạt tối thiểu 23/25 điểm, có 1 câu điểm liệt.
 *   Nguồn: luatvietnam.vn (hạng A1) và lsvn.vn (so sánh A1/A), tra cứu 05/12/2026.
 *   Tỉ lệ số câu theo nhóm kiến thức (8 quy định chung, 1 văn hoá/đạo đức,
 *   1 kỹ thuật lái xe, 8 báo hiệu đường bộ, 6 sa hình, + 1 câu điểm liệt = 25)
 *   lấy theo tài liệu hướng dẫn ôn tập của Trường dạy lái xe Tân Sơn (tài liệu
 *   người dùng cung cấp) — đây là tỉ lệ tham khảo để sinh đề luyện tập, KHÔNG
 *   phải trích dẫn trực tiếp từ văn bản pháp luật, vì bản thân Thông tư không
 *   công bố chi tiết ma trận từng câu.
 *
 * "chuan-bi-2027" (áp dụng từ 01/03/2027 theo Thông tư 108/2026/TT-BCA, ban
 * hành 29/6/2026, hiệu lực 01/07/2026):
 *   - A1 và A: 40 câu / 27 phút / đạt tối thiểu 36/40 điểm (giống nhau cho
 *     cả hai hạng).
 *   Nguồn: nguoiquansat.vn, tra cứu 05/12/2026 — bài báo không nêu rõ điều/
 *   phụ lục cụ thể trong Thông tư 108, chỉ nêu số liệu tổng và căn cứ văn bản.
 *   Tỉ lệ phân bổ theo nhóm kiến thức cho cơ cấu 40 câu CHƯA được công bố
 *   công khai chi tiết; số liệu dưới đây là ước lượng theo tỉ lệ của cơ cấu
 *   25 câu hiện hành (nhân hệ số 40/25 = 1.6) để phục vụ luyện tập, KHÔNG
 *   phải số liệu chính thức. Cần cập nhật lại khi Cục CSGT công bố ma trận
 *   đề chính thức cho cơ cấu mới.
 */
(function (global) {
  const CH = {
    I: "Chương I. Quy định chung và quy tắc giao thông đường bộ",
    II: "Chương II. Văn hóa giao thông, đạo đức người lái xe, kỹ năng phòng cháy chữa cháy và cứu hộ cứu nạn",
    III: "Chương III. Kỹ thuật lái xe",
    V: "Chương V. Báo hiệu đường bộ",
    VI: "Chương VI. Giải thế sa hình và kỹ năng xử lý tình huống giao thông"
  };

  global.GPLX_EXAM_STRUCTURE = {
    "hien-hanh": {
      label: "Cơ cấu hiện hành (đến 28/02/2027)",
      total: 25,
      thoiGianPhut: 19,
      lietCount: 1,
      diemDat: { A1: 21, A: 23 },
      tongDiem: 25,
      chuong: [
        { ten: CH.I, soLuong: 8 },
        { ten: CH.II, soLuong: 1 },
        { ten: CH.III, soLuong: 1 },
        { ten: CH.V, soLuong: 8 },
        { ten: CH.VI, soLuong: 6 }
      ],
      ghiChu:
        "25 câu / 19 phút. Đạt: A1 ≥ 21/25 điểm, A ≥ 23/25 điểm, không sai câu điểm liệt.",
      nguon: [
        { ten: "luatvietnam.vn — Thi bằng lái xe A1 2025", url: "https://luatvietnam.vn/giao-thong/thi-bang-lai-xe-a1-863-104039-article.html" },
        { ten: "lsvn.vn — So sánh lý thuyết hạng A/A1", url: "https://lsvn.vn/nhung-quy-dinh-can-luu-y-khi-thi-ly-thuyet-bang-lai-xe-hang-a-a1-a161035.html" }
      ]
    },
    "chuan-bi-2027": {
      label: "Chế độ chuẩn bị — áp dụng từ 01/03/2027",
      total: 40,
      thoiGianPhut: 27,
      lietCount: 2,
      diemDat: { A1: 36, A: 36 },
      tongDiem: 40,
      uocLuong: true,
      chuong: [
        { ten: CH.I, soLuong: 13 },
        { ten: CH.II, soLuong: 2 },
        { ten: CH.III, soLuong: 1 },
        { ten: CH.V, soLuong: 13 },
        { ten: CH.VI, soLuong: 10 }
      ],
      ghiChu:
        "40 câu / 27 phút. Đạt ≥ 36/40 điểm (cả A1 và A). Tổng số câu, thời gian và điểm đạt là số liệu chính thức theo Thông tư 108/2026/TT-BCA. Tỉ lệ phân bổ theo từng nhóm kiến thức bên dưới là ƯỚC LƯỢNG theo tỉ lệ cơ cấu hiện hành, chưa có ma trận chính thức được công bố.",
      nguon: [
        { ten: "nguoiquansat.vn — Quy định mới về sát hạch lái xe", url: "https://nguoiquansat.vn/quy-dinh-moi-ve-sat-hach-lai-xe-tang-so-luong-cau-hoi-ly-thuyet-301288.html" }
      ]
    }
  };
})(window);
