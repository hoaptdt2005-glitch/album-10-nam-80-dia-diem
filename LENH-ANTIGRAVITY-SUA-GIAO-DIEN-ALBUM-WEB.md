# CÂU LỆNH ANTIGRAVITY — SỬA GIAO DIỆN WEB ALBUM 10 NĂM · 80 ĐỊA ĐIỂM (BẢN CẬP NHẬT SAU KHI XEM TRANG THẬT)

Repo: `hoaptdt2005-glitch/album-10-nam-80-dia-diem` (nhánh `main`)
Trang thật: https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/
Bản cập nhật ngày 07/12/2026, thay thế toàn bộ bản câu lệnh trước trong chính file này.

**CHẾ ĐỘ LÀM VIỆC LIÊN TỤC (theo yêu cầu của chủ album):** làm các việc theo đúng thứ tự trong hàng đợi hiện tại (Việc 14 → Việc 17), xong việc nào cập nhật trạng thái vào `PHOI-HOP-ALBUM.md` rồi chuyển ngay việc tiếp theo, không dừng chờ giữa các việc. Việc 1 → Việc 13 đã hoàn thành, KHÔNG làm lại. Muse giám sát nền mỗi 2 giờ: kiểm chứng từng việc trên trang thật và bổ sung việc mới vào cuối hàng đợi khi hàng đợi sắp cạn.

## KẾT QUẢ KIỂM TRA MỚI NHẤT CỦA Muse (đối chiếu code tại HEAD 1928e8dc + trang thật, 07/12/2026 18:17)

### BỔ SUNG 07/12/2026 20:05 (đối chiếu code + trang thật tại HEAD `159ca5fb`)

- [VERIFIED] Cập nhật mốc ngày cưới + 20 cảnh cưới + điện ảnh sáng da (commit `edee082`, `ec053a0`, `e6f04b7`, `42d319f0`, `159ca5fb`): code khớp — `index.html` có mốc 24/12/2016–24/12/2026 (14 chỗ), `weddingToggle`, `data-cinema-bright="on"`, `inputCinemaBright`; `js/album-data.js` đủ 80 địa điểm, 20 cờ `isWeddingShot`, 80 `photoPath` duy nhất đều có file thật trong `photos/` + `cover.jpg`; `probeAllPhotos()` còn nguyên, `PHOTO_CACHE_VER = "20261207e"`; mọi id JS khớp HTML (4 id còn lại do JS tự sinh khi chạy); cú pháp `node --check` OK cho cả `app.js` và `album-data.js`; `css/style.css` có quy tắc cinema-bright, wedding-pill, `@media print`, dark theme; favicon + og:image còn nguyên.
- [VERIFIED] Live 20:02–20:05: bộ đếm lên đủ "80 / 80 khung hình"; `#diem-39` mở đúng lightbox Bruges (đóng mục kiểm tra lại từ 18:12 — lỗi trước chỉ do cache JS cũ); trang 404 live đúng câu chữ file repo "Không tìm thấy trang này trong hành trình 80 địa điểm." + nút "Về Trang Chủ Tập Ảnh" (ghi nhận 18:12 "Lạc đường rồi." không tái hiện — đã đóng); 3 ảnh làm lại `17-kyoto.jpg`, `26-zhangjiajie.jpg`, `cover.jpg` tải hiển thị đúng kích thước.
- [VERIFIED] **LỖI MỚI — cờ ảnh cưới lệch ảnh thật (xem Việc 14):** chỉ 11/20 mã `isWeddingShot` khớp ảnh cưới thật; 9 mã gắn nhầm (`#11, #14, #18, #32, #57, #63, #70, #75, #80`), 7 ảnh cưới thật chưa gắn cờ (`#03, #43, #50, #53, #60, #71, #77`). Đã nhìn trực tiếp 6 ảnh mẫu trên trang thật để xác nhận.
- [VERIFIED] **Việc 11–13 ĐÃ XONG** (theo `PHOI-HOP-ALBUM.md` cập nhật 18:59): Việc 11 README đồng bộ, Việc 12 `?v=20261207` cho `album-data.js`, Việc 13 Print Preview PDF thật + OG Preview trên opengraph.xyz. KHÔNG làm lại Việc 11–13.

ĐÃ ĐẠT — KHÔNG CẦN SỬA LẠI:

- [VERIFIED] Deploy GitHub Pages đã live bản mới nhất: file ảnh `photos/80-jokulsarlon.jpg` mở thật được tại domain Pages (1920×1280) — cả 80 ảnh + ảnh bìa đã lên web.
- [VERIFIED] **Việc 1 ĐÃ XONG (kiểm chứng live 18:08):** `index.html` đã có favicon SVG data URI chữ X nền tối + `og:image` → `photos/cover.jpg` (1280×1920, khớp kích thước thật của cover.jpg), kèm `og:url` và Twitter Card. Bộ đếm hero lên đủ "80 / 80 khung hình", ảnh bìa hiển thị, lightbox Sa Pa (NO. 04) mở đúng ảnh thật 3:2, 0 ảnh lỗi, không lỗi JS. KHÔNG làm lại Việc 1.
- [VERIFIED] **Việc 3 ĐÃ XONG:** ghi chú bảo trì dữ liệu hai nơi đã có trong README.md (sửa trong `scripts/destinations_part1.py` / `destinations_part2.py` rồi chạy `python scripts/build_data.py`). KHÔNG làm lại Việc 3.
- [VERIFIED] **Việc 4–10 ĐÃ XONG (kiểm tra code tại HEAD 1928e8dc + kiểm chứng live 18:12):** Việc 4 canonical/robots/theme-color/JSON-LD/sitemap.xml/robots.txt (live: sitemap + robots tải đúng); Việc 5 aspect-ratio 3/2 + width/height + decoding async + lazy + fetchpriority high cho ảnh bìa; Việc 6 alt "Tên — Quốc gia" + aria-label + focus-visible + trả focus + sửa tiếp commit 1928e8dc (Enter mở lightbox kể cả khi focus ở phần tử con trong thẻ, `role="button"` cho thẻ ảnh, focus bọc `requestAnimationFrame`); Việc 7 deep-link `#diem-`/`#no-` + nút sao chép liên kết; Việc 8 `404.html` phong cách album (live: URL sai hiện đúng trang 404 riêng, nút về trang chủ hoạt động); Việc 9 `@media print` + break-inside avoid; Việc 10 nút "Tải ảnh này" (live: thấy nút trong lightbox) + phím tắt có chặn khi gõ.
- [VERIFIED] **Chống cache cũ (commit e9bc714a, 18:19):** `css/style.css` và `js/app.js` đã có tham số `?v=20261207` trong `index.html`; `og:image` và favicon còn nguyên. Antigravity đã kiểm chứng `#diem-39` mở đúng Bruges trên trang thật sau khi thêm tham số này — lần thử `#diem-39` không mở của Muse lúc 18:12 là do cache JS bản cũ, không phải lỗi code.
- [VERIFIED] **Checklist 10 mục đã được Antigravity chạy trên trang thật (18:22):** desktop `1366×900`, viewport `680×800`, mobile `360×780` — đạt 80/80 khung hình, Sáng/Tối, Slideshow, Bản đồ 80 ghim, Bộ lọc & Tìm kiếm, Modal Tùy chỉnh lưu `localStorage`, Mobile không tràn ngang, `#diem-39`, phím `Tab`/`Enter`/`Space`/`ArrowRight`/`Escape`, trang `404.html`. Tab Actions: run `47809002790` (commit `e9bc714`) xanh `completed / success`; các run `47807289422`, `47808190081` cũng xanh. Còn [CHƯA KIỂM CHỨNG]: Print Preview trên hệ điều hành và gửi thử link thật trên app Zalo/Facebook — xem Việc 13.

- [VERIFIED] Lỗi bộ đếm ảnh đếm thiếu ở bản cũ ĐÃ ĐƯỢC BẢN THIẾT KẾ LẠI TỰ SỬA: `js/app.js` nay có `probeAllPhotos()` (đổi tên từ `probeInitialPhotos()`) kiểm tra tồn tại từng file ảnh bằng `fetch` HEAD theo lô làm chính, `new Image()` dự phòng khi HEAD lỗi, rồi mới đếm — kiểm chứng live bộ đếm lên đúng 80/80. Đây chính là nội dung Việc 2 (xem ghi chú ở Việc 2 bên dưới); không đụng vào cơ chế này nữa nếu chủ album chưa xác nhận giữ lại.
- [VERIFIED] Chế độ Sáng/Tối: khối `[data-theme="dark"]` trong `css/style.css` định nghĩa lại đầy đủ bộ biến màu và toàn stylesheet dùng biến (171 chỗ `var(--...)`) — kiến trúc đạt, chỉ cần nhìn kiểm chứng trực quan ở mục Kiểm chứng.
- [VERIFIED] Bộ lọc dạng dropdown năm/châu lục ở bản cũ đã được thay bằng dải lọc châu lục + nhóm chương theo năm + ô tìm kiếm; JS nhất quán với HTML mới (không còn tham chiếu phần tử đã xóa; các id như `mapHoverCard`, `modalDynamicImg` do JS tự sinh khi chạy, không phải lỗi).
- [VERIFIED] Đường dẫn `css/style.css`, `js/album-data.js`, `js/app.js` giữ nguyên và nạp đúng.

## VIỆC 1 — BỔ SUNG FAVICON VÀ ẢNH CHIA SẺ og:image (ưu tiên cao nhất) — ✅ ĐÃ XONG, KHÔNG LÀM LẠI

Đã làm trong commit ae26b41 (17:51) và cbfd711 (17:56); Muse kiểm chứng trên trang thật 07/12/2026 18:08 [VERIFIED]: favicon SVG data URI chữ X nền tối, `og:image` → `photos/cover.jpg` 1280×1920, kèm `og:url` và Twitter Card; bộ đếm 80/80, lightbox đúng ảnh thật. Bỏ qua việc này, chuyển sang việc tiếp theo trong hàng đợi.

## VIỆC 2 (TÙY CHỌN — HIỆU NĂNG) — ĐÃ TRIỂN KHAI TRONG CODE, CHỜ CHỦ XÁC NHẬN GIỮ LẠI

`probeAllPhotos()` trong `js/app.js` (đổi tên từ `probeInitialPhotos()`) hiện đã dùng `fetch(photoPath, { method: "HEAD" })` theo lô nhỏ làm chính và `new Image()` làm dự phòng khi HEAD lỗi — đúng như mô tả ban đầu của việc này, và kiểm chứng live bộ đếm vẫn lên đúng 80/80. Việc này được đưa vào code trong commit ae26b41/cbfd711 trước khi có phê duyệt ghi nhận; lệnh làm liên tục của chủ album lúc 17:59 bao gồm cả Việc 1–10 nên nhiều khả năng đã được chấp thuận theo lệnh đó. **Antigravity: KHÔNG sửa gì thêm ở việc này** cho đến khi chủ album xác nhận trong `PHOI-HOP-ALBUM.md`; nếu cô không đồng ý thì mới hoàn lại cơ chế đếm cũ (tải thử `new Image()` toàn bộ 80 ảnh).

## VIỆC 3 — DỮ LIỆU TRÙNG HAI NƠI — ✅ ĐÃ XONG, KHÔNG LÀM LẠI

`js/album-data.js` (~365KB) và `data/destinations.json` (~365KB) chứa cùng một bộ dữ liệu 80 địa điểm. Mọi lần sửa dữ liệu địa điểm/prompt về sau BẮT BUỘC đi qua `scripts/build_data.py` để biên dịch lại cả hai file cùng lúc; không sửa tay một file lẻ. Lưu ý này ĐÃ CÓ trong README.md (mục cấu trúc dự án) — Muse đọc tại HEAD cbfd711 [VERIFIED]. Không cần sửa gì thêm ở việc này.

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

## HÀNG ĐỢI BỔ SUNG (Muse thêm ngày 07/12/2026 18:17 vì hàng đợi Việc 1–10 đã cạn — làm lần lượt sau Việc 10) — ✅ VIỆC 11–13 ĐÃ XONG (Antigravity báo cáo 18:59, xem PHOI-HOP-ALBUM.md), KHÔNG LÀM LẠI

### VIỆC 11 — ĐỒNG BỘ README VỚI GIAO DIỆN HIỆN TẠI (chỉ sửa tài liệu) — ✅ ĐÃ XONG
- README.md Bước 1 bước 3 còn hướng dẫn "Chuyển sang tab Prompt Studio (80)" để copy prompt, nhưng giao diện đã gỡ phần xem prompt từ commit ae26b41 (`js/app.js` hiện tại không còn tham chiếu "prompt" nào). Sửa hướng dẫn này cho khớp thực tế: trỏ người đọc sang file `prompts/80-prompts-vi-en.md` để xem/copy prompt.
- Rà lại các bước còn lại trong README (nút "Tùy chỉnh", "Thử Ảnh Từ Máy") xem nhãn nút hiện tại có khớp không; sửa những chỗ lệch.
- Không đổi giao diện, không sửa dữ liệu địa điểm/prompt. Kiểm chứng: đọc lại README, mọi tên nút/tab nêu trong đó đều có thật trên giao diện.

### VIỆC 12 — THÊM THAM SỐ PHIÊN BẢN CHO `js/album-data.js` (đồng bộ chống cache cũ) — ✅ ĐÃ XONG
- `css/style.css` và `js/app.js` đã có `?v=20261207` trong `index.html` (commit e9bc714) nhưng `js/album-data.js` thì chưa (Muse kiểm tra `index.html` tại HEAD e9bc714a [VERIFIED]). Thêm tham số phiên bản tương tự (`?v=20261207`) cho `js/album-data.js` để lần sau dữ liệu đổi, trình duyệt không giữ bản cũ.
- Kiểm chứng: xem nguồn trang thấy cả ba file đều có tham số phiên bản; tải lại trang, bộ đếm vẫn lên 80/80.

### VIỆC 13 — HOÀN TẤT 2 MỤC KIỂM CHỨNG CÒN THIẾU — ✅ ĐÃ XONG
- (a) Xem trước khi in (Print Preview) trên trình duyệt desktop: in thử, xác nhận từng ảnh + tên địa điểm nằm trọn trong trang, không phần tử thừa; ghi kết quả vào `PHOI-HOP-ALBUM.md`.
- (b) Kiểm tra ảnh xem trước khi chia sẻ bằng công cụ xem trước og công khai (không cần tài khoản): gửi link album xem có hiện ảnh bìa cover.jpg không.
- Mục gửi thử link thật trên app Zalo/Facebook để chủ album tự thực hiện khi tiện. Không đăng nhập bằng bất kỳ tài khoản nào.

## HÀNG ĐỢI BỔ SUNG (Muse thêm ngày 07/12/2026 20:05 vì hàng đợi Việc 1–13 đã cạn — làm lần lượt, không chờ duyệt giữa các việc)

### VIỆC 14 — SỬA CỜ ẢNH CƯỚI KHỚP ẢNH THẬT (lỗi thật, ưu tiên cao nhất)
- Vấn đề [VERIFIED]: `isWeddingShot` trong `js/album-data.js` đang gắn cờ cưới cho 20 ID `#02, #05, #11, #14, #17, #18, #30, #32, #33, #35, #41, #46, #49, #54, #57, #63, #70, #72, #75, #80`, nhưng chỉ 11 ID khớp ảnh cưới thật của Muse. 9 ID bị gắn nhầm (ảnh thực tế là trang phục du lịch thường ngày): `#11 Phi Phi, #14 Bali, #18 Phú Sĩ, #32 Maldives, #57 New York, #63 Uyuni, #70 Sydney, #75 Lofoten, #80 Jökulsárlón`. 7 ảnh cưới thật không được gắn cờ: `#03 Hạ Long, #43 Positano, #50 Prague, #53 Neuschwanstein, #60 Banff, #71 Queenstown, #77 Rovaniemi`. Muse đã nhìn trực tiếp 6 ảnh mẫu trên trang thật để xác nhận (03/50/60 là cưới nhưng không có nhãn; 11/14/32 có nhãn nhưng là đồ thường).
- Cách làm: sửa cờ `isWeddingShot` trong `scripts/destinations_part1.py` / `scripts/destinations_part2.py` rồi chạy `python scripts/build_data.py` để biên dịch lại cả `js/album-data.js` và `data/destinations.json` cùng lúc — KHÔNG sửa tay một file lẻ (quy ước Việc 3). Danh sách đúng 18 ID: `#02, #03, #05, #17, #30, #33, #35, #41, #43, #46, #49, #50, #53, #54, #60, #71, #72, #77`. Ảnh bìa `cover.jpg` cũng là ảnh cưới nhưng không tính vào bộ lọc địa điểm. Cập nhật nhãn nút bộ lọc "Ảnh cưới (20)" → "Ảnh cưới (18)" (ưu tiên lấy số đếm từ dữ liệu, không hard-code nếu làm được); chế độ trình chiếu riêng ảnh cưới chạy đúng 18 ảnh. Cập nhật mọi chỗ còn ghi "20 ảnh cưới" trong giao diện/README sang 18 nếu chỗ đó đếm theo bộ lọc (giữ nguyên câu chữ về thiết kế 20 cảnh cưới trong prompt/tài liệu nếu chỉ nói về ý tưởng gốc).
- KHÔNG tự ý đổi cờ sang 2 ID khác để đủ số 20: nếu chủ album muốn giữ đúng 20 cảnh cưới trong repo thì Muse sẽ tạo thêm 2 ảnh cưới ở 2 địa điểm khác do cô chọn (đang chờ chủ quyết trong PHOI-HOP-ALBUM.md). Không đổi tên/chạm file trong `photos/`.
- Kiểm chứng: bật bộ lọc "Ảnh cưới" trên trang thật — đúng 18 thẻ, tất cả đều có nhãn "✦ Ảnh cưới" và đều là váy cưới/vest; tắt bộ lọc hiện đủ 80; kiểm tra mẫu `#03 Hạ Long, #50 Prague, #60 Banff` CÓ trong danh sách lọc, `#11 Phi Phi, #14 Bali, #32 Maldives` KHÔNG còn trong danh sách; trình chiếu cưới chạy đủ 18 ảnh, không lẫn ảnh thường.

### VIỆC 15 — TRUY CẬP: SKIP-LINK + ARIA-LIVE + BẪY FOCUS TRONG MODAL
- Thêm skip-link "Bỏ qua tới tập ảnh" ngay đầu trang (chỉ hiện rõ khi focus bằng bàn phím), trỏ tới `#albumContainer`.
- Thêm `aria-live="polite"` cho `#progressText` (bộ đếm khung hình) và `#resultSummary` (dòng đếm kết quả lọc) để trình đọc màn hình nghe được tiến độ đếm/lọc.
- Bẫy focus trong lightbox (`#detailModal`) và modal Tùy chỉnh (`#settingsModal`): khi modal đang mở, Tab/Shift+Tab chỉ di chuyển trong modal, không thoát ra ngoài; Esc đóng modal và trả focus về đúng phần tử đã mở nó (giữ nguyên hành vi trả focus của lightbox đã có).
- Kiểm chứng: chỉ dùng bàn phím Tab từ đầu trang tới được tập ảnh qua skip-link; mở lightbox, Tab nhiều lần không thoát ra ngoài modal; Esc đóng và focus quay về đúng thẻ ảnh; kiểm tra thuộc tính `aria-live` có trong DOM và bộ đếm cập nhật không làm mất focus.

### VIỆC 16 — HIỆU NĂNG: CONTENT-VISIBILITY CHO CÁC THẺ CHƯƠNG SAU
- Thêm `content-visibility: auto` + `contain-intrinsic-size` (ước lượng theo chiều cao thẻ tỷ lệ 3:2, ví dụ `auto 480px` hoặc giá trị khớp thực tế) cho các `.exhibit-card` ở chương sau chương 1, để trình duyệt giảm công việc render ban đầu khi trang dài 80 thẻ.
- Không đổi cơ chế lazy-loading hiện tại, không đổi cơ chế đếm ảnh `probeAllPhotos()`, không đổi layout/giao diện luxury editorial.
- Kiểm chứng: tải lại trang (hard reload), bộ đếm vẫn lên đủ 80/80; cuộn qua cả 10 chương, ảnh hiện đủ, không khung trắng kẹt; đo định tính thời gian hiển thị nội dung đầu tiên / tương tác ban đầu không chậm hơn trước.

### VIỆC 17 — SEO/CHIA SẺ: OG:IMAGE:ALT + OG:LOCALE + SITEMAP LASTMOD
- Thêm `og:image:alt` ("Ảnh bìa tập ảnh kỷ niệm 10 năm ngày cưới — 80 địa điểm vòng quanh thế giới") và `og:locale` (`vi_VN`) vào `index.html`.
- Cập nhật `lastmod` trong `sitemap.xml` thành ngày deploy mới nhất mỗi khi nội dung trang đổi (ghi chú ngắn quy trình này vào README.md nếu chưa có).
- Kiểm chứng: xem nguồn trang thấy đủ thẻ mới; kiểm tra lại qua công cụ xem trước og công khai (opengraph.xyz, không cần tài khoản) hiện đúng ảnh bìa + tiêu đề; mở `sitemap.xml` trên domain Pages thấy `lastmod` mới.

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

- Việc 1–3: chỉ sửa `index.html`, `js/app.js` (Việc 2 — chỉ khi được đồng ý), `README.md`. Việc 4–10: được sửa thêm `sitemap.xml`, `robots.txt`, `404.html` (tạo mới tại thư mục gốc), `css/style.css` và `js/app.js` trong đúng phạm vi mô tả từng việc. Việc 11: chỉ sửa `README.md`. Việc 12: chỉ sửa `index.html` (thêm tham số phiên bản cho `js/album-data.js`). Việc 13: chỉ kiểm chứng và báo cáo, không sửa code. Việc 14: chỉ sửa cờ `isWeddingShot` qua `scripts/destinations_part1.py` / `scripts/destinations_part2.py` + chạy `scripts/build_data.py`, nhãn bộ lọc và chế độ trình chiếu cưới trong `js/app.js`/`index.html` nếu cần; không chạm file trong `photos/`, không đổi cờ sang ID khác để đủ số 20. Việc 15: chỉ sửa `index.html`/`css/style.css`/`js/app.js` trong phạm vi skip-link, aria-live, bẫy focus. Việc 16: chỉ sửa `css/style.css` (content-visibility). Việc 17: chỉ sửa `index.html` (thẻ og), `sitemap.xml` (lastmod) và `README.md` (ghi chú quy trình).
- Không đổi tên/di chuyển file trong `photos/`, không sửa nội dung 80 prompt và dữ liệu địa điểm ngoài cơ chế Việc 3, không phá cơ chế đếm ảnh và giao diện luxury editorial hiện tại.
- Commit trước khi sửa mỗi việc; sửa xong việc nào kiểm chứng việc đó trên trang thật rồi mới sang việc tiếp theo.
- Báo cáo kết quả theo từng việc vào `PHOI-HOP-ALBUM.md`, kèm nhãn [VERIFIED] cho những gì đã mở xem/kiểm chứng thật trên trang thật.
