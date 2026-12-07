# 10 Years · 80 Places (2016–2026) — Web Album Kỷ Niệm Cặp Đôi

Bộ web album tĩnh chuẩn **GitHub Pages** cho chủ đề **cặp đôi kỷ niệm 10 năm (2016–2026)** đi qua **80 địa điểm vòng quanh thế giới**, đi kèm trọn bộ **80 prompt AI song ngữ (Tiếng Việt & Tiếng Anh)** + **prompt ảnh bìa** + **bản đồ hành trình**.

---

## Cấu trúc dự án

- `index.html`, `css/style.css`, `js/app.js`: Giao diện Web Album phong cách tạp chí ảnh (2 tab **Tập Ảnh** và **Bản Đồ**, các nút trên cùng **Trình chiếu**, **Giao diện tối** / **Giao diện sáng**, **Tùy chỉnh**; Lightbox chi tiết với **Khung trước**, **Khung sau**, **Yêu thích**, **Sao chép liên kết**, **Tải ảnh này**; hỗ trợ liên kết sâu `#diem-<id>` và chế độ in `@media print`).
- `js/album-data.js`: Dữ liệu 80 địa điểm nhúng sẵn (chạy trực tiếp cả khi mở `index.html` lẫn trên GitHub Pages).
- `data/destinations.json`: Bản JSON chuẩn hóa dữ liệu 80 địa điểm.
- `prompts/80-prompts-vi-en.md`: Tài liệu tổng hợp đầy đủ bảng mục lục + 80 prompt Tiếng Việt & Tiếng Anh (chỉ lưu trong repo để tham khảo/tạo ảnh; giao diện web công khai không hiển thị phần prompt).
- `photos/`: Thư mục chứa ảnh thật (`cover.jpg` và `01-hoi-an.jpg` .. `80-jokulsarlon.jpg`).
- `404.html`, `sitemap.xml`, `robots.txt`: Trang lỗi đồng bộ phong cách album và tệp cấu hình SEO cho GitHub Pages.
- `scripts/`: Bộ script Python (`build_data.py`). **Lưu ý bảo trì:** `js/album-data.js` và `data/destinations.json` dùng chung một bộ dữ liệu — mọi lần chỉnh sửa địa điểm về sau cần sửa trong `scripts/destinations_part1.py` / `destinations_part2.py` rồi chạy `python scripts/build_data.py` để biên dịch đồng bộ cả hai file (không sửa tay một file lẻ).
- `.github/workflows/deploy-pages.yml`: Workflow tự động xuất bản lên GitHub Pages khi push vào nhánh `main`.

---

## Bước 1: Tạo ảnh, ghép thử và tùy chỉnh tập ảnh

1. Mở file [prompts/80-prompts-vi-en.md](prompts/80-prompts-vi-en.md) trong repo để xem hoặc sao chép 80 prompt song ngữ (Tiếng Việt / Tiếng Anh) kèm ảnh chân dung tham chiếu khi tạo ảnh.
2. Lưu ảnh kết quả vào thư mục `photos/` đúng tên file quy định:
   - Ảnh bìa: `photos/cover.jpg`
   - 80 địa điểm: `photos/01-hoi-an.jpg` đến `photos/80-jokulsarlon.jpg` (xem danh sách đầy đủ trong `photos/HUONG-DAN-DAT-TEN-ANH.txt`).
3. Mở `index.html` trực tiếp trên trình duyệt:
   - Bấm **Tùy chỉnh** trên thanh công cụ trên cùng để đổi **Tiêu đề tập ảnh / Tên cặp đôi** và **Lời đề từ mở đầu** (lưu trên trình duyệt).
   - Nếu muốn xem thử ảnh từ máy trước khi đẩy lên GitHub, bấm **Tùy chỉnh** → **Ghép thử ảnh từ máy tính** để chọn một hoặc nhiều file ảnh đúng tên/số thứ tự.
   - Dùng bộ lọc **Yêu thích**, **Chỉ ảnh đã có**, dải chương `I · 2016` .. `X · 2025`, châu lục hoặc ô tìm kiếm; bấm **Trình chiếu** (hoặc **Trình Chiếu Điện Ảnh**) để phát toàn màn hình.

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
