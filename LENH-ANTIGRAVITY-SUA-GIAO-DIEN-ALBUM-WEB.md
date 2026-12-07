# CÂU LỆNH ANTIGRAVITY — SỬA GIAO DIỆN WEB ALBUM 10 NĂM · 80 ĐỊA ĐIỂM (BẢN CẬP NHẬT SAU KHI XEM TRANG THẬT)

Repo: `hoaptdt2005-glitch/album-10-nam-80-dia-diem` (nhánh `main`)
Trang thật: https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/
Bản cập nhật ngày 07/12/2026, thay thế toàn bộ bản câu lệnh trước trong chính file này.

**CHẾ ĐỘ LÀM VIỆC LIÊN TỤC (theo yêu cầu của chủ album):** làm các việc theo đúng thứ tự Việc 1 → Việc 10, xong việc nào cập nhật trạng thái vào `PHOI-HOP-ALBUM.md` rồi chuyển ngay việc tiếp theo, không dừng chờ giữa các việc. Muse giám sát nền mỗi 2 giờ: kiểm chứng từng việc trên trang thật và bổ sung việc mới vào cuối hàng đợi khi hàng đợi sắp cạn.

## KẾT QUẢ KIỂM TRA MỚI NHẤT CỦA Muse (đối chiếu code tại HEAD mới nhất + trang thật)

ĐÃ ĐẠT — KHÔNG CẦN SỬA LẠI:

- [VERIFIED] Deploy GitHub Pages đã live bản mới nhất: file ảnh `photos/80-jokulsarlon.jpg` mở thật được tại domain Pages (1920×1280) — cả 80 ảnh + ảnh bìa đã lên web.
- [VERIFIED] Lỗi bộ đếm ảnh đếm thiếu ở bản cũ ĐÃ ĐƯỢC BẢN THIẾT KẾ LẠI TỰ SỬA: `js/app.js` nay có `probeInitialPhotos()` kiểm tra tồn tại từng file ảnh ngay khi mở trang rồi mới đếm. Không đụng vào cơ chế này nữa, trừ Việc 2 tùy chọn bên dưới.
- [VERIFIED] Chế độ Sáng/Tối: khối `[data-theme="dark"]` trong `css/style.css` định nghĩa lại đầy đủ bộ biến màu và toàn stylesheet dùng biến (171 chỗ `var(--...)`) — kiến trúc đạt, chỉ cần nhìn kiểm chứng trực quan ở mục Kiểm chứng.
- [VERIFIED] Bộ lọc dạng dropdown năm/châu lục ở bản cũ đã được thay bằng dải lọc châu lục + nhóm chương theo năm + ô tìm kiếm; JS nhất quán với HTML mới (không còn tham chiếu phần tử đã xóa; các id như `mapHoverCard`, `modalDynamicImg` do JS tự sinh khi chạy, không phải lỗi).
- [VERIFIED] Đường dẫn `css/style.css`, `js/album-data.js`, `js/app.js` giữ nguyên và nạp đúng.

## VIỆC 1 — BỔ SUNG FAVICON VÀ ẢNH CHIA SẺ og:image (ưu tiên cao nhất)

Đã xác thực trong `index.html` bản mới nhất: vẫn CHƯA có favicon và CHƯA có `og:image` — gửi link album qua Zalo/Facebook sẽ không hiện ảnh xem trước, tab trình duyệt không có biểu tượng riêng.

Cách sửa:
- Thêm `<link rel="icon">`: dùng `photos/cover.jpg` hoặc emblem số "10" dạng SVG data URI.
- Thêm `og:image` (URL tuyệt đối `https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/photos/cover.jpg`), `og:url` và thẻ Twitter Card cơ bản. Giữ nguyên các thẻ meta hiện có (title/description/og:title/og:description vừa được thiết kế lại).

## VIỆC 2 (TÙY CHỌN — HIỆU NĂNG) — GIẢM DỮ LIỆU TẢI NGẦM KHI MỞ TRANG

`probeInitialPhotos()` hiện tải TOÀN BỘ 80 ảnh gốc (tổng ~34MB) trong nền chỉ để đếm số ảnh tồn tại. Trên điện thoại/mạng yếu, lần mở đầu sẽ tốn dữ liệu và có thể chậm.

Nếu chủ album đồng ý, đổi cơ chế probe sang `fetch(photoPath, { method: "HEAD" })` theo lô nhỏ và đếm phản hồi ok; khi HEAD lỗi thì dự phòng bằng cách tải thử `new Image()` như hiện tại. Hành vi phải giữ nguyên: bộ đếm cuối cùng vẫn đúng số ảnh tồn tại, ảnh thiếu vẫn hiện khung giữ chỗ, ảnh ghép từ máy (`state.localPreviews`) vẫn ưu tiên và không đếm trùng. Chưa được đồng ý thì KHÔNG làm việc này.

## VIỆC 3 — DỮ LIỆU TRÙNG HAI NƠI (ghi chú bảo trì, không sửa code kỳ này)

`js/album-data.js` (~365KB) và `data/destinations.json` (~365KB) chứa cùng một bộ dữ liệu 80 địa điểm. Mọi lần sửa dữ liệu địa điểm/prompt về sau BẮT BUỘC đi qua `scripts/build_data.py` để biên dịch lại cả hai file cùng lúc; không sửa tay một file lẻ. Bổ sung đúng lưu ý này vào README.md (mục cấu trúc dự án) nếu chưa có.

## HÀNG ĐỢI VIỆC TIẾP THEO (làm lần lượt, không chờ duyệt giữa các việc)

### VIỆC 4 — SEO & THẺ CHIA SẺ HOÀN THIỆN
- Bổ sung nếu thiếu: `<link rel="canonical">` trỏ URL Pages chính thức, `meta robots` index/follow, `meta theme-color` cho cả hai chế độ sáng/tối (dùng thuộc tính media prefers-color-scheme).
- Tạo `sitemap.xml` tĩnh tại thư mục gốc liệt kê trang chủ album (URL tuyệt đối), khai báo trong `robots.txt` mới tại thư mục gốc (cho phép crawl toàn bộ, trỏ sitemap).
- Thêm JSON-LD dạng CollectionPage (tên album, mô tả, số phần tử 80) trong `index.html`.
- Kiểm chứng: mở trực tiếp sitemap.xml và robots.txt trên domain Pages đều tải được; xem nguồn trang thấy đủ thẻ mới.

### VIỆC 5 — HIỆU NĂNG HIỂN THỊ, CHỐNG NHẢY LAYOUT
- Khung ảnh trong lưới (exhibit-card) và ảnh bìa: đặt sẵn tỷ lệ khung (aspect-ratio theo tỷ lệ ảnh thật 3:2) hoặc width/height để trang không nhảy khi ảnh tải xong.
- Ảnh thêm `decoding="async"`; giữ nguyên cơ chế lazy hiện tại cho các chương sau chương 1; ảnh bìa hero cân nhắc `fetchpriority="high"`.
- Bổ sung `preconnect` cho fonts.googleapis.com và fonts.gstatic.com nếu chưa có.
- Kiểm chứng: tải lại trang với mạng chậm mô phỏng — khung giữ chỗ đúng kích thước ngay từ đầu, chữ và thẻ không xê dịch khi ảnh hiện; bộ đếm vẫn lên 80/80.

### VIỆC 6 — TRUY CẬP (ACCESSIBILITY)
- Mọi ảnh địa điểm có `alt` dạng "Tên địa điểm — Quốc gia" (lấy từ chính dữ liệu địa điểm, không bịa).
- Nút bấm chỉ có chữ viết tắt/biểu tượng phải có `aria-label` đầy đủ; trạng thái focus bằng bàn phím (`:focus-visible`) nhìn rõ ở cả hai chế độ Sáng/Tối.
- Lightbox: đóng bằng Esc, phím mũi tên chuyển ảnh (bổ sung nếu thiếu), khi đóng trả focus về đúng thẻ ảnh vừa mở.
- Kiểm chứng: chỉ dùng bàn phím (Tab/Enter/Esc/mũi tên) mở và đóng được lightbox; bật chế độ tối vẫn thấy rõ vòng focus.

### VIỆC 7 — LIÊN KẾT SÂU TỪNG ĐỊA ĐIỂM
- Nếu chưa có: mở trang kèm `#diem-<id>` (ví dụ `#diem-39`) thì tự cuộn tới địa điểm đó và mở lightbox của nó.
- Trong lightbox thêm nút "Sao chép liên kết" chép URL kèm hash của địa điểm đang xem; bấm thẻ ảnh ở chế độ Bản đồ cũng cập nhật hash tương ứng.
- Kiểm chứng: mở link có hash trong tab mới → đúng địa điểm hiện lightbox; nút sao chép dán ra đúng URL.

### VIỆC 8 — TRANG 404 ĐỒNG BỘ PHONG CÁCH
- Tạo `404.html` tại thư mục gốc theo đúng phong cách luxury editorial của album (dùng chung biến màu sáng/tối cơ bản, font serif tiêu đề), nội dung ngắn gọn + nút về trang chủ album.
- Kiểm chứng: mở một URL sai bất kỳ dưới domain Pages → hiện trang 404 mới, bấm nút về được trang chủ.

### VIỆC 9 — CHẾ ĐỘ IN THÀNH TRANG ALBUM GIẤY
- Thêm `@media print` trong `css/style.css`: ẩn thanh công cụ trên cùng, nút bấm và các lớp trang trí; mỗi thẻ ảnh là một khối không bị cắt giữa hai trang (`break-inside: avoid`); nền trắng, chữ đen.
- Kiểm chứng: xem trước khi in (Print Preview) — từng ảnh + tên địa điểm nằm trọn trong trang, không phần tử thừa.

### VIỆC 10 — TẢI ẢNH TỪ LIGHTBOX + PHÍM TẮT
- Trong lightbox thêm nút "Tải ảnh này" tải đúng file ảnh gốc của địa điểm đang xem (thuộc tính download với đúng tên file trong `photos/`).
- Rà soát phím tắt toàn trang: Esc đóng mọi lớp phủ đang mở; không phím tắt nào xung đột với thao tác gõ trong ô tìm kiếm/ô nhập prompt.
- Kiểm chứng: tải thử 2 ảnh ở hai chương khác nhau, file về đúng tên và mở được; gõ chữ trong ô tìm kiếm không bị phím tắt nào chặn.

## KIỂM CHỨNG TRÊN TRANG THẬT (bắt buộc sau khi làm Việc 1, và rà lại sau mỗi việc lớn)

1. Mở https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/ bằng hard reload (Ctrl+F5): tab trình duyệt hiện favicon mới; bộ đếm tiến tới 80/80 khung hình.
2. Bấm nút "Giao diện tối" rồi quay lại "Giao diện sáng": nền, chữ, bản đồ và thẻ ảnh đổi màu hài hòa ở cả hai chế độ, không vùng nào trắng/xám lạc tông.
3. Cuộn qua cả 10 chương năm: mọi khung hiện ảnh thật; mở lightbox 2–3 địa điểm ở các năm khác nhau: ảnh lớn, nút Trước/Sau, prompt VI/EN, nút Copy hoạt động.
4. Trình chiếu: chạy, tạm dừng, chuyển ảnh, đóng bằng Esc.
5. Bản đồ: đủ ghim 80 điểm, rê chuột hiện thẻ tên, bấm ghim mở đúng địa điểm.
6. Dải lọc châu lục + ô tìm kiếm: lọc đúng, dòng đếm kết quả khớp.
7. Modal Tùy chỉnh: đổi tên cặp đôi + mô tả ngoại hình, lưu, tải lại trang vẫn giữ; prompt copy ra có chèn mô tả ngoại hình.
8. Khung điện thoại ~360px: không vỡ layout, chữ không tràn, thanh công cụ trên cùng không che nội dung.
9. Kiểm tra ảnh xem trước khi chia sẻ (Zalo/Facebook hoặc công cụ share debugger): hiện ảnh bìa cover.jpg.
10. Tab Actions trên GitHub: lần deploy "Deploy Web Album to GitHub Pages" mới nhất xanh.

## GIỚI HẠN PHẠM VI

- Việc 1–3: chỉ sửa `index.html`, `js/app.js` (Việc 2 — chỉ khi được đồng ý), `README.md`. Việc 4–10: được sửa thêm `sitemap.xml`, `robots.txt`, `404.html` (tạo mới tại thư mục gốc), `css/style.css` và `js/app.js` trong đúng phạm vi mô tả từng việc.
- Không đổi tên/di chuyển file trong `photos/`, không sửa nội dung 80 prompt và dữ liệu địa điểm ngoài cơ chế Việc 3, không phá cơ chế đếm ảnh và giao diện luxury editorial hiện tại.
- Commit trước khi sửa mỗi việc; sửa xong việc nào kiểm chứng việc đó trên trang thật rồi mới sang việc tiếp theo.
- Báo cáo kết quả theo từng việc vào `PHOI-HOP-ALBUM.md`, kèm nhãn [VERIFIED] cho những gì đã mở xem/kiểm chứng thật trên trang thật.
