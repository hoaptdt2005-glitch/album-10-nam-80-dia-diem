# CÂU LỆNH ANTIGRAVITY — SỬA GIAO DIỆN WEB ALBUM 10 NĂM · 80 ĐỊA ĐIỂM (BẢN CẬP NHẬT SAU KHI XEM TRANG THẬT)

Repo: `hoaptdt2005-glitch/album-10-nam-80-dia-diem` (nhánh `main`)
Trang thật: https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/
Bản cập nhật ngày 07/12/2026, thay thế toàn bộ bản câu lệnh trước trong chính file này.

## KẾT QUẢ KIỂM TRA MỚI NHẤT CỦA Muse (đối chiếu code tại HEAD mới nhất + trang thật)

ĐÃ ĐẠT — KHÔNG CẦN SỬA LẠI:

- [VERIFIED] Deploy GitHub Pages đã live bản mới nhất: file ảnh `photos/80-jokulsarlon.jpg` mở thật được tại domain Pages (1920×1280) — cả 80 ảnh + ảnh bìa đã lên web.
- [VERIFIED] Lỗi bộ đếm ảnh đếm thiếu ở bản cũ ĐÃ ĐƯỢC BẢN THIẾT KẾ LẠI TỰ SỬA: `js/app.js` nay có `probeInitialPhotos()` kiểm tra tồn tại từng file ảnh ngay khi mở trang rồi mới đếm. Không đụng vào cơ chế này nữa, trừ Việc 2 tùy chọn bên dưới.
- [VERIFIED] Chế độ Sáng/Tối: khối `[data-theme="dark"]` trong `css/style.css` định nghĩa lại đầy đủ bộ biến màu và toàn stylesheet dùng biến (171 chỗ `var(--...)`) — kiến trúc đạt, chỉ cần nhìn kiểm chứng trực quan ở mục Kiểm chứng.
- [VERIFIED] Bộ lọc dạng dropdown năm/châu lục ở bản cũ đã được thay bằng dải lọc châu lục + nhóm chương theo năm + ô tìm kiếm; JS nhất quán với HTML mới (không còn tham chiếu phần tử đã xóa; các id như `mapHoverCard`, `modalDynamicImg` do JS tự sinh khi chạy, không phải lỗi).
- [VERIFIED] Đường dẫn `css/style.css`, `js/album-data.js`, `js/app.js` giữ nguyên và nạp đúng.

## VIỆC 1 — BỔ SUNG FAVICON VÀ ẢNH CHIA SẺ og:image (việc cần sửa thật, ưu tiên cao nhất)

Đã xác thực trong `index.html` bản mới nhất: vẫn CHƯA có favicon và CHƯA có `og:image` — gửi link album qua Zalo/Facebook sẽ không hiện ảnh xem trước, tab trình duyệt không có biểu tượng riêng.

Cách sửa:
- Thêm `<link rel="icon">`: dùng `photos/cover.jpg` hoặc emblem số "10" dạng SVG data URI.
- Thêm `og:image` (URL tuyệt đối `https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/photos/cover.jpg`), `og:url` và thẻ Twitter Card cơ bản. Giữ nguyên các thẻ meta hiện có (title/description/og:title/og:description vừa được thiết kế lại).

## VIỆC 2 (TÙY CHỌN — HIỆU NĂNG) — GIẢM DỮ LIỆU TẢI NGẦM KHI MỞ TRANG

`probeInitialPhotos()` hiện tải TOÀN BỘ 80 ảnh gốc (tổng ~34MB) trong nền chỉ để đếm số ảnh tồn tại. Trên điện thoại/mạng yếu, lần mở đầu sẽ tốn dữ liệu và có thể chậm.

Nếu chủ album đồng ý, đổi cơ chế probe sang `fetch(photoPath, { method: "HEAD" })` theo lô nhỏ và đếm phản hồi ok; khi HEAD lỗi thì dự phòng bằng cách tải thử `new Image()` như hiện tại. Hành vi phải giữ nguyên: bộ đếm cuối cùng vẫn đúng số ảnh tồn tại, ảnh thiếu vẫn hiện khung giữ chỗ, ảnh ghép từ máy (`state.localPreviews`) vẫn ưu tiên và không đếm trùng. Chưa được đồng ý thì KHÔNG làm việc này.

## VIỆC 3 — DỮ LIỆU TRÙNG HAI NƠI (ghi chú bảo trì, không sửa code kỳ này)

`js/album-data.js` (~365KB) và `data/destinations.json` (~365KB) chứa cùng một bộ dữ liệu 80 địa điểm. Mọi lần sửa dữ liệu địa điểm/prompt về sau BẮT BUỘC đi qua `scripts/build_data.py` để biên dịch lại cả hai file cùng lúc; không sửa tay một file lẻ. Bổ sung đúng lưu ý này vào README.md (mục cấu trúc dự án) nếu chưa có.

## KIỂM CHỨNG TRÊN TRANG THẬT (bắt buộc sau khi làm Việc 1)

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

- Chỉ sửa `index.html` (Việc 1), `js/app.js` (Việc 2 — chỉ khi được đồng ý), `README.md` (Việc 3). Không đổi tên/di chuyển file trong `photos/`, không sửa nội dung 80 prompt và dữ liệu địa điểm ngoài cơ chế Việc 3, không phá cơ chế đếm ảnh và giao diện luxury editorial hiện tại.
- Commit trước khi sửa mỗi việc; sửa xong việc nào kiểm chứng việc đó trên trang thật rồi mới sang việc tiếp theo.
- Báo cáo kết quả theo từng việc, kèm nhãn [VERIFIED] cho những gì đã mở xem/kiểm chứng thật trên trang thật.
