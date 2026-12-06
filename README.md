# GPLX Việt Nam — Hệ thống ôn luyện và thi thử giấy phép lái xe

Website tĩnh (HTML/CSS/JS thuần, không framework, không backend) giúp ôn tập
và thi thử lý thuyết giấy phép lái xe Việt Nam. Chạy hoàn toàn phía trình
duyệt, lưu tiến độ bằng `localStorage`, không yêu cầu đăng nhập, hoạt động
ngoại tuyến sau lần tải đầu (PWA).

## 1. Tình trạng dữ liệu hiện tại — ĐỌC KỸ TRƯỚC KHI SỬ DỤNG

Ngân hàng câu hỏi hiện có **249/250 câu** cho **hạng A1 và A**, được trích
xuất từ file PDF *"250 câu hỏi thi lý thuyết lái xe mô tô"* của **Trường dạy
lái xe Tân Sơn** — một tài liệu nội bộ do trung tâm dạy lái biên soạn lại
từ bộ 600 câu hỏi sát hạch của Bộ Công an, **không phải file gốc trực tiếp
từ Cục CSGT**.

Trước khi công bố hoặc sử dụng cho mục đích chính thức, bạn nên:

- Đối chiếu lại nội dung, đáp án với bản 600 câu chính thức tại
  [csgt.vn](https://www.csgt.vn/) hoặc văn bản được Cục CSGT công bố.
- Lưu ý 2 điểm bất thường đã phát hiện ngay trong tài liệu gốc (đã ghi chú
  trong `data/questions-a1-a.json` → `meta.ghi_chu_du_lieu` và từng câu có
  `ghi_chu_du_lieu`):
  - Câu 155 bị đánh số trùng 2 lần trong tài liệu gốc — câu thứ hai đã được
    đánh lại thành **156** để tránh trùng ID.
  - Tài liệu gốc nhảy số từ câu **228** sang **230** (không có câu 229) —
    đây là khoảng trống có sẵn trong tài liệu nguồn, **không** được lấp bằng
    câu tự tạo.
- Bộ này **chưa có** các hạng B, B1, C1, C, D1, D2, D và chưa có Chương IV
  (Cấu tạo và sửa chữa). Xem mục 6 để biết cách nạp thêm dữ liệu.

Cấu trúc đề thi (số câu / thời gian / điểm đạt) cho A1, A:

| Cơ cấu | Số câu | Thời gian | Điểm đạt (A1) | Điểm đạt (A) | Nguồn |
|---|---|---|---|---|---|
| Hiện hành (đến 28/02/2027) | 25 | 19 phút | 21/25 | 23/25 | luatvietnam.vn, lsvn.vn |
| Từ 01/03/2027 | 40 | 27 phút | 36/40 | 36/40 | Thông tư 108/2026/TT-BCA (qua nguoiquansat.vn) |

Tỉ lệ phân bổ câu hỏi theo từng nhóm kiến thức cho cơ cấu 40 câu (2027) là
**ước lượng tham khảo**, chưa có ma trận chính thức — xem ghi chú chi tiết
trong `data/exam-structure.js`.

## 2. Cấu trúc thư mục

```
gplx-viet-nam/
├── index.html          # Trang vào duy nhất (SPA, hash router)
├── 404.html            # Chuyển hướng về index.html (GitHub Pages)
├── manifest.json        # Cấu hình PWA
├── sw.js                 # Service Worker — cache ngoại tuyến
├── robots.txt / sitemap.xml
├── assets/
│   ├── icons/            # Icon app (PNG)
│   └── signs/             # 126 ảnh biển báo/sa hình (.webp), trích từ PDF nguồn
├── css/
│   ├── themes.css        # Biến màu sáng/tối
│   ├── style.css          # Style chính
│   └── responsive.css      # Breakpoint mobile/tablet/desktop
├── js/
│   ├── storage.js         # Lớp localStorage (tiến độ, câu sai, yêu thích, lịch sử thi)
│   ├── questions.js        # Nạp & truy vấn ngân hàng câu hỏi, sinh đề thi
│   ├── router.js            # Hash router
│   ├── app.js                # Bootstrap, trang chủ, helpers dùng chung
│   ├── practice.js             # Hệ thống ôn tập
│   ├── exam.js                  # Hệ thống thi thử
│   ├── signs.js                   # Thư viện biển báo & sa hình
│   ├── progress.js                 # Trang tiến độ học tập (biểu đồ canvas)
│   ├── laws.js                      # Trang tra cứu luật giao thông
│   └── settings.js                   # Trang cài đặt (theme, xuất/nhập dữ liệu)
└── data/
    ├── questions-a1-a.json # 249 câu hỏi hạng A1/A (dữ liệu chính)
    ├── exam-structure.js     # Cấu trúc đề thi + nguồn trích dẫn
    └── legal-content.js        # Tóm tắt luật giao thông + nguồn trích dẫn
```

## 3. Chạy thử trên máy (trước khi triển khai)

Cần một server tĩnh đơn giản (không thể mở trực tiếp bằng `file://` vì
trình duyệt chặn `fetch()` dữ liệu JSON):

```bash
cd gplx-viet-nam
python3 -m http.server 8080
# Mở http://localhost:8080/index.html
```

## 4. Triển khai lên GitHub Pages

1. Tạo repository mới trên GitHub, ví dụ `gplx-viet-nam`.
2. Đẩy toàn bộ nội dung thư mục này lên nhánh `main`:
   ```bash
   git init
   git add .
   git commit -m "Khởi tạo website GPLX Việt Nam"
   git branch -M main
   git remote add origin https://github.com/<ten-ban>/gplx-viet-nam.git
   git push -u origin main
   ```
3. Vào **Settings → Pages** của repo, chọn **Source: Deploy from a branch**,
   nhánh `main`, thư mục `/ (root)`. Lưu lại.
4. Sau 1–2 phút, trang sẽ chạy tại:
   `https://<ten-ban>.github.io/gplx-viet-nam/`
5. Mở `sitemap.xml` và thay địa chỉ mẫu bằng địa chỉ thật của bạn.

**Lưu ý khi chạy dưới dạng GitHub Project Pages** (đường dẫn có thêm
`/ten-repo/`): toàn bộ liên kết trong dự án đều dùng đường dẫn **tương đối**
(không bắt đầu bằng `/`), nên hoạt động đúng ở cả hai dạng URL
(`user.github.io/` hoặc `user.github.io/ten-repo/`) mà không cần sửa gì
thêm.

### Tên miền riêng
Tạo file `CNAME` ở thư mục gốc chứa đúng 1 dòng là tên miền của bạn (ví dụ
`onthi-gplx.vn`), rồi trỏ bản ghi DNS theo hướng dẫn của GitHub Pages.

## 5. Dùng ngoại tuyến (PWA)

Sau khi mở trang lần đầu (có mạng), Service Worker (`sw.js`) sẽ tự cache lại
toàn bộ giao diện, mã nguồn và dữ liệu câu hỏi. Từ lần sau, trang vẫn dùng
được khi tắt mạng. Trên điện thoại, người dùng có thể chọn "Thêm vào màn
hình chính" / "Cài đặt ứng dụng" từ trình duyệt để dùng như app thật.

## 6. Cập nhật / bổ sung ngân hàng câu hỏi

Để thêm các hạng khác (B, B1, C1, C, D1, D2, D) hoặc Chương IV:

1. Tạo file dữ liệu mới theo đúng schema của `data/questions-a1-a.json`
   (mỗi câu hỏi có `id`, `so_cau_goc`, `noi_dung`, `dap_an` (mảng `{nhan,
   noi_dung}`), `dap_an_dung`, `hinh_anh`, `nhom_kien_thuc`,
   `hang_gplx_ap_dung`, `diem_liet`, `nguon_du_lieu`).
2. Đặt tên file theo quy ước đã có sẵn trong cấu trúc thư mục ban đầu, ví dụ
   `data/questions-b1.json`.
3. Thêm một dòng nạp dữ liệu tương tự trong `js/questions.js` (hàm `load()`)
   và cập nhật bộ lọc theo hạng.
4. **Luôn ghi rõ nguồn** (`nguon_du_lieu`) cho mỗi câu, và nếu phát hiện lỗi
   /khoảng trống trong tài liệu nguồn, ghi chú lại thay vì tự bịa câu hỏi để
   lấp đầy — đúng nguyên tắc đã áp dụng cho bộ A1/A hiện tại.

Không có trang quản trị ghi trực tiếp lên GitHub Pages (vì đây là hosting
tĩnh, không có backend) — việc cập nhật dữ liệu cần thực hiện bằng cách sửa
file JSON rồi commit/push lại như trên.

## 7. Đã kiểm tra trước khi bàn giao

- Toàn bộ 9 trang (Trang chủ, Ôn tập, Thi thử, Biển báo, Sa hình, Luật GT,
  Tiến độ, Cài đặt) hoạt động, không có lỗi JavaScript trong Console.
- Luồng trả lời câu hỏi, đánh dấu yêu thích, lưu câu sai hoạt động đúng,
  được xác minh qua kiểm thử tự động (Playwright) lẫn kiểm tra ảnh chụp màn
  hình.
- Luồng thi thử đầy đủ: sinh đề, đếm giờ, đánh dấu câu, nộp bài, chấm điểm,
  xử lý đúng quy tắc "sai câu điểm liệt → KHÔNG ĐẠT dù đủ điểm tổng", xem
  lại chi tiết từng câu — đã kiểm thử bằng cách làm thử một đề đầy đủ.
- Giao diện sáng/tối, responsive mobile (390px) và desktop (1280px) đã được
  chụp ảnh kiểm tra.
- Toàn bộ 249 câu đã qua kiểm tra: đúng 1 đáp án đúng/câu, không câu nào
  thiếu đáp án; 126 câu có hình ảnh đã được cắt sạch (không dính watermark)
  và nén sang WebP (giảm từ ~21MB xuống ~1.8MB).

### Còn thiếu / cần làm tiếp
- Đối chiếu 249 câu với bản 600 câu chính thức của Cục CSGT (xem mục 1).
- Bổ sung dữ liệu các hạng GPLX còn lại và Chương IV.
- Bổ sung phần giải thích đáp án chi tiết cho từng câu (`giai_thich` hiện
  đang để trống — giao diện sẽ hiển thị thông báo mặc định khi câu trả lời
  sai mà chưa có giải thích).
