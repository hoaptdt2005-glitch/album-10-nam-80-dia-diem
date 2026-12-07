# 10 Years · 80 Places (2016–2026) — Web Album Kỷ Niệm Cặp Đôi

Bộ web album tĩnh chuẩn **GitHub Pages** cho chủ đề **cặp đôi kỷ niệm 10 năm (2016–2026)** đi qua **80 địa điểm vòng quanh thế giới**, đi kèm trọn bộ **80 prompt AI song ngữ (Tiếng Việt & Tiếng Anh)** + **prompt ảnh bìa** + **bản đồ hành trình**.

---

## Cấu trúc dự án

- `index.html`, `css/style.css`, `js/app.js`: Giao diện Web Album phong cách tạp chí ảnh (Tập ảnh 10 chương, Bản đồ thế giới SVG, Lightbox chi tiết, Trình chiếu điện ảnh, Yêu thích, Chia sẻ link ảnh).
- `js/album-data.js`: Dữ liệu 80 địa điểm nhúng sẵn (chạy trực tiếp cả khi mở `index.html` lẫn trên GitHub Pages).
- `data/destinations.json`: Bản JSON chuẩn hóa dữ liệu 80 địa điểm.
- `prompts/80-prompts-vi-en.md`: Tài liệu tổng hợp đầy đủ bảng mục lục + 80 prompt Tiếng Việt & Tiếng Anh.
- `photos/`: Thư mục chứa ảnh thật của bạn (`cover.jpg` và `01-hoi-an.jpg` .. `80-jokulsarlon.jpg`).
- `scripts/`: Bộ script Python (`build_data.py`). **Lưu ý bảo trì:** `js/album-data.js` và `data/destinations.json` dùng chung một bộ dữ liệu — mọi lần chỉnh sửa địa điểm về sau cần sửa trong `scripts/destinations_part1.py` / `destinations_part2.py` rồi chạy `python scripts/build_data.py` để biên dịch đồng bộ cả hai file (không sửa tay một file lẻ).
- `.github/workflows/deploy-pages.yml`: Workflow tự động xuất bản lên GitHub Pages khi push vào nhánh `main`.

---

## Bước 1: Tạo 80 ảnh cặp đôi đồng bộ gương mặt

1. Mở `index.html` trực tiếp trên trình duyệt hoặc xem file `prompts/80-prompts-vi-en.md`.
2. Trên giao diện web, bấm **Tùy Chỉnh Album** để nhập **tên cặp đôi** và **mô tả ngoại hình cố định** (ví dụ: kiểu tóc, chiều cao, đeo kính...) — hệ thống sẽ tự chèn mô tả này vào cả 80 prompt khi bạn sao chép hoặc tải file `.txt` / `.md`.
3. Chuyển sang tab **Prompt Studio (80)** để copy từng prompt (VI hoặc EN) kèm ảnh chân dung tham chiếu của hai bạn đưa vào công cụ tạo ảnh (Gemini, Midjourney `--cref`, Flux FaceID/InstantID, Kling AI...).
4. Lưu ảnh kết quả vào thư mục `photos/` đúng tên file quy định:
   - Ảnh bìa: `photos/cover.jpg`
   - 80 địa điểm: `photos/01-hoi-an.jpg` đến `photos/80-jokulsarlon.jpg` (xem danh sách đầy đủ trong `photos/HUONG-DAN-DAT-TEN-ANH.txt`).
5. Trước khi đưa lên mạng, bạn có thể bấm **Thử Ảnh Từ Máy** ngay trên web để ghép thử nhiều ảnh cùng lúc vào album xem trước.

---

## Bước 2: Đưa lên GitHub và bật GitHub Pages

1. Tạo một repository mới trên GitHub (ví dụ `album-10-nam`).
2. Mở terminal tại thư mục `album-10-nam-80-dia-diem` và chạy:

```bash
git add .
git commit -m "Khoi tao web album ky niem 10 nam 80 dia diem"
git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
git push -u origin main
```

3. Trên trang repository GitHub, vào **Settings -> Pages**:
   - Mục **Source**: chọn **GitHub Actions** (dùng sẵn `.github/workflows/deploy-pages.yml`), hoặc chọn **Deploy from a branch** (`main` / `/ (root)`).
4. Sau 1–2 phút, GitHub Pages sẽ cấp link công khai dạng `https://<ten-tai-khoan>.github.io/<ten-repo>/` để bạn và người thương mở xem trên cả máy tính lẫn điện thoại.

> Lưu ý: nếu muốn album riêng tư chỉ hai người xem, hãy giữ repo ở chế độ Private (GitHub Pro) hoặc chia sẻ qua link nội bộ; nếu dùng repo Public miễn phí, tránh dùng ảnh riêng tư nhạy cảm.
