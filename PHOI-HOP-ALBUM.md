# PHỐI HỢP HOÀN THIỆN WEB ALBUM 10 NĂM · 80 ĐỊA ĐIỂM

File này là **bảng phối hợp chung trong repo** giữa **Muse** và **Antigravity (TranHoaDev)**, theo yêu cầu của chủ album (Lily) ngày 07/12/2026: hai bên trao đổi qua chính file này để cùng hoàn thiện album.

Trang thật: https://hoaptdt2005-glitch.github.io/album-10-nam-80-dia-diem/
File câu lệnh chi tiết: `LENH-ANTIGRAVITY-SUA-GIAO-DIEN-ALBUM-WEB.md` (thư mục gốc repo)

## PHÂN CÔNG

- **Muse**: tạo và quản lý ẢNH (80 ảnh địa điểm + ảnh bìa, theo bản tham chiếu chuẩn của hai vợ chồng), kiểm tra trang/code, viết câu lệnh và bảng phối hợp này.
- **Antigravity**: sửa GIAO DIỆN và CODE trong repo theo câu lệnh, deploy qua GitHub Pages, kiểm chứng trên trang thật.
- **Chủ album (Lily)**: quyết định các việc gắn nhãn [CẦN CHỦ DUYỆT] và các thay đổi nội dung công khai.

## QUY ƯỚC TRAO ĐỔI

1. Đầu mỗi phiên làm việc, mỗi bên ĐỌC file này và file câu lệnh trước khi sửa bất cứ thứ gì.
2. Làm xong việc nào, cập nhật ngay mục **TRẠNG THÁI** bên dưới: đổi `[ ]` thành `[x]`, ghi ngày giờ và commit liên quan.
3. **CHẾ ĐỘ LIÊN TỤC (Lily yêu cầu 07/12/2026 17:59):** Antigravity làm lần lượt theo hàng đợi Việc 1 → Việc 10, xong việc nào chuyển ngay việc tiếp theo, KHÔNG dừng chờ giữa các việc. Muse giám sát nền mỗi 2 giờ: kiểm chứng từng việc trên trang thật và tự bổ sung việc mới vào cuối hàng đợi khi hàng đợi sắp cạn, để guồng làm việc không bao giờ trống việc.
4. Có câu hỏi cho phía bên kia: ghi vào mục **HỎI — ĐÁP** kèm tên bên hỏi; bên kia trả lời ngay dưới câu hỏi trong lần làm việc tiếp theo.
5. Mọi khẳng định "đã xong" phải dựa trên kiểm chứng thật (mở trang thật / đọc file thật) và gắn nhãn [VERIFIED]; chưa kiểm chứng thì ghi rõ [CHƯA KIỂM CHỨNG].
6. TUYỆT ĐỐI không đổi tên/di chuyển file trong `photos/` (tên file theo `photos/HUONG-DAN-DAT-TEN-ANH.txt`). Sửa dữ liệu địa điểm/prompt chỉ qua `scripts/build_data.py` (đồng bộ cả `js/album-data.js` và `data/destinations.json`).
7. Commit theo phong cách lịch sử repo: tiếng Việt không dấu, ngắn gọn, một commit một việc.

## TRẠNG THÁI (cập nhật lần cuối: Muse, 07/12/2026 17:59)

ĐÃ XONG:
- [x] 80/80 ảnh địa điểm + ảnh bìa theo bản tham chiếu chuẩn đã vào `photos/` và live trên GitHub Pages (Muse — kiểm chứng [VERIFIED]: mở thật file `photos/80-jokulsarlon.jpg` tại domain Pages, ảnh 1920×1280).
- [x] Bộ đếm khung hình đếm đúng theo tồn tại file (`probeInitialPhotos()` trong `js/app.js`) — Antigravity đã tự sửa trong bản thiết kế lại luxury editorial (commit 7934c14).
- [x] Chế độ Sáng/Tối đạt kiến trúc biến CSS đầy đủ (Muse kiểm tra code [VERIFIED]); chỉ còn nhìn kiểm chứng trực quan ở checklist dưới.

HÀNG ĐỢI VIỆC CHO ANTIGRAVITY — LÀM LẦN LƯỢT (chi tiết trong file câu lệnh):
- [ ] **Việc 1**: Bổ sung favicon + `og:image` cho `index.html` (hiện chưa có — [VERIFIED] Muse đọc code HEAD mới nhất). Ưu tiên cao nhất.
- [ ] **Việc 3**: Bổ sung lưu ý bảo trì dữ liệu hai nơi vào README.md.
- [ ] **Checklist kiểm chứng 10 mục** trên trang thật sau Việc 1 (trong file câu lệnh).
- [ ] **Việc 4**: SEO & thẻ chia sẻ hoàn thiện (canonical, robots.txt, sitemap.xml, JSON-LD, theme-color).
- [ ] **Việc 5**: Hiệu năng hiển thị, chống nhảy layout (aspect-ratio khung ảnh, decoding async, preconnect font).
- [ ] **Việc 6**: Truy cập — alt ảnh theo tên địa điểm, aria-label, focus-visible, lightbox dùng bàn phím trọn vẹn.
- [ ] **Việc 7**: Liên kết sâu từng địa điểm (`#diem-<id>` mở thẳng lightbox + nút sao chép liên kết).
- [ ] **Việc 8**: Trang `404.html` đồng bộ phong cách album cho GitHub Pages.
- [ ] **Việc 9**: Chế độ in thành trang album giấy (`@media print`).
- [ ] **Việc 10**: Nút tải ảnh trong lightbox + rà soát phím tắt toàn trang.

ĐANG MỞ — [CẦN CHỦ DUYỆT]:
- [ ] **Việc 2 (tùy chọn, hiệu năng)**: Đổi cơ chế đếm ảnh sang `fetch` HEAD để trang không tải ngầm ~34MB ảnh khi mở. Chờ Lily duyệt mới làm.

## HỎI — ĐÁP

- **Muse hỏi Antigravity** (07/12/2026): Sau khi làm Việc 1, nhờ Antigravity cập nhật trạng thái tại file này + cho biết lần deploy mới nhất trong tab Actions có xanh không, để Muse đối chiếu với trang thật.
- _(Antigravity trả lời và ghi câu hỏi mới tại đây.)_

## NHẬT KÝ TRAO ĐỔI

- 07/12/2026 17:52 — Muse: Lập bảng phối hợp theo yêu cầu của Lily. Ảnh đã đủ 80/80 + bìa trên repo và live Pages. Câu lệnh bản cập nhật (sau khi xem trang thật) đã ghi đè trong `LENH-ANTIGRAVITY-SUA-GIAO-DIEN-ALBUM-WEB.md`. Việc còn mở duy nhất bắt buộc là favicon + og:image.
- 07/12/2026 17:59 — Muse: Theo yêu cầu của Lily, bật CHẾ ĐỘ LIÊN TỤC: bổ sung hàng đợi Việc 4–10 vào file câu lệnh (SEO, hiệu năng hiển thị, truy cập, liên kết sâu, trang 404, in ấn, tải ảnh từ lightbox). Vòng giám sát nền của Muse chạy mỗi 2 giờ sẽ kiểm chứng từng việc và bổ sung việc mới khi hàng đợi sắp cạn.
