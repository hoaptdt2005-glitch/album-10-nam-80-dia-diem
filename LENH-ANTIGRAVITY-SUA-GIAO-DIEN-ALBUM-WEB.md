# CÂU LỆNH ANTIGRAVITY — KIỂM TRA & SỬA GIAO DIỆN WEB ALBUM 10 NĂM · 80 ĐỊA ĐIỂM

Repo: `hoaptdt2005-glitch/album-10-nam-80-dia-diem` (nhánh `main`)
Trang thật: https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/

## BỐI CẢNH ĐÃ XÁC THỰC (Muse kiểm tra trực tiếp ngày 07/12/2026)

- [VERIFIED] Trang GitHub Pages đã chạy, hiển thị đúng tiêu đề và hero.
- [VERIFIED] 80 ảnh địa điểm + ảnh bìa đã nằm trong `photos/`, đặt tên đúng 100% theo `photos/HUONG-DAN-DAT-TEN-ANH.txt` (01-hoi-an.jpg → 80-jokulsarlon.jpg, cover.jpg). TUYỆT ĐỐI KHÔNG đổi tên các file ảnh này.
- [VERIFIED] Workflow `.github/workflows/deploy-pages.yml` dùng actions chính thức (checkout v4, configure-pages v5, upload-pages-artifact v3, deploy-pages v4), chạy khi push vào `main`.

## VIỆC 1 — BỘ ĐẾM "X / 80 ẢNH ĐÃ LÊN KHUNG" ĐẾM THIẾU (lỗi thật, ưu tiên cao nhất)

Nguyên nhân đã xác thực trong `js/app.js`: bộ đếm chỉ tăng khi ảnh bắn sự kiện `load` (`state.loadedPhotos`), trong khi thẻ ảnh dùng `loading="lazy"` — ảnh chưa cuộn tới gần thì chưa tải, nên khách mở trang lần đầu sẽ thấy bộ đếm thấp hơn số ảnh thật dù file đã có đủ 80. Cảm giác như album thiếu ảnh.

Cách sửa:
- Khi khởi tạo, kiểm tra sự tồn tại của TỪNG `item.photoPath` (fetch HEAD theo lô nhỏ, hoặc tải thử bằng `new Image()` ngoài màn hình) và cộng vào bộ đếm những file tồn tại; giữ cơ chế đếm theo `load` hiện tại làm dự phòng.
- KHÔNG phá hành vi hiện tại: ảnh lỗi/không có → vẫn hiện postcard placeholder; ảnh local do người dùng ghép thử (`state.localPreviews`) vẫn được ưu tiên và không đếm trùng.
- Sau sửa, mở trang lần đầu (chưa cuộn) bộ đếm phải tiến tới đúng số ảnh thật đang có trong `photos/`.

## VIỆC 2 — THIẾU FAVICON VÀ ẢNH CHIA SẺ (og:image)

Đã xác thực: `index.html` chưa có favicon, chưa có `og:image` — gửi link album qua Zalo/Facebook sẽ không có ảnh xem trước.

Cách sửa:
- Thêm favicon: dùng ảnh bìa `photos/cover.jpg` hoặc emblem số "10" dạng SVG data URI, khai báo `<link rel="icon">`.
- Thêm `og:image` (URL tuyệt đối `https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/photos/cover.jpg`), `og:url`, và thẻ Twitter Card cơ bản. Giữ nguyên các thẻ meta hiện có.

## VIỆC 3 — KIỂM TRA CẤU HÌNH GITHUB PAGES VÀ LẦN DEPLOY SAU KHI CÓ ẢNH

- Vào Settings → Pages của repo: Source phải là **GitHub Actions**. Nếu chưa bật, bật lên.
- Mở tab Actions: xác nhận các lần chạy workflow "Deploy Web Album to GitHub Pages" sau những commit thêm ảnh ngày 07/12/2026 đều xanh (Success). Nếu đỏ, đọc log, sửa đúng nguyên nhân rồi chạy lại (Re-run hoặc push một commit nhỏ).

## VIỆC 4 — DỮ LIỆU TRÙNG HAI NƠI (ghi chú bảo trì, không sửa code kỳ này)

Đã xác thực: `js/album-data.js` (~365KB) và `data/destinations.json` (~365KB) chứa cùng một bộ dữ liệu 80 địa điểm. Mọi lần sửa dữ liệu địa điểm/prompt về sau BẮT BUỘC đi qua `scripts/build_data.py` để biên dịch lại cả hai file cùng lúc; không sửa tay một file lẻ. Bổ sung đúng lưu ý này vào README.md (mục cấu trúc dự án) nếu chưa có.

## VIỆC 5 (TÙY CHỌN, chỉ làm khi được chủ album đồng ý) — ẢNH THUMBNAIL NHẸ CHO LƯỚI ALBUM

80 ảnh JPG nặng tổng ~34MB; lưới album đã có `loading="lazy"` nên chấp nhận được. Nếu mở trên điện thoại thấy chậm, hãy sinh thêm bản thumbnail nhẹ (ví dụ thư mục `photos/thumbs/`, bề ngang ~800px) cho lưới album và slideshow, giữ ảnh gốc cho lightbox xem chi tiết. Không tự làm khi chưa được đồng ý.

## KIỂM CHỨNG SAU KHI SỬA (bắt buộc, trên trang thật)

1. Mở https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/ bằng hard reload (Ctrl+F5): bộ đếm tiến tới 80/80 mà không cần cuộn trang (sau Việc 1).
2. Cuộn qua cả 10 chương năm: mọi khung đều hiện ảnh thật, không còn postcard placeholder ở địa điểm đã có ảnh.
3. Mở lightbox một địa điểm: ảnh lớn, nút Trước/Sau, prompt VI/EN và nút Copy đều hoạt động.
4. Trình chiếu (Slideshow): chạy, tạm dừng, chuyển ảnh, đóng bằng Esc.
5. Bản đồ hành trình: đủ ghim, rê chuột hiện tên, bấm ghim mở đúng địa điểm.
6. Bộ lọc năm / châu lục / ô tìm kiếm: lọc đúng và đếm "Đang hiển thị X / 80 địa điểm" khớp kết quả.
7. Modal Tùy Chỉnh Album: lưu tên cặp đôi + mô tả ngoại hình, tải lại trang vẫn giữ, prompt copy ra có chèn mô tả ngoại hình.
8. Kiểm tra trên khung điện thoại (~360px): không vỡ layout, chữ không tràn.
9. Gửi link album qua Zalo/Facebook (hoặc trình kiểm tra share debugger): hiện ảnh bìa làm ảnh xem trước (sau Việc 2).
10. Tab Actions trên GitHub: lần deploy mới nhất xanh.

## GIỚI HẠN PHẠM VI

- Chỉ sửa các file giao diện/dữ liệu được nêu ở trên (`index.html`, `js/app.js`, `css/style.css` khi thật cần, `README.md` cho Việc 4). Không đổi tên/di chuyển file trong `photos/`, không sửa nội dung 80 prompt và dữ liệu địa điểm ngoài cơ chế Việc 4.
- Sao lưu (commit) trước khi sửa mỗi việc; sửa xong việc nào kiểm chứng việc đó trên trang thật rồi mới sang việc tiếp theo.
- Báo cáo kết quả theo từng việc, kèm nhãn [VERIFIED] cho những gì đã mở xem/kiểm chứng thật trên trang thật.
