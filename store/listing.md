# Học Anh Văn trên Google Play

Nội dung để dán vào Play Console. Hình ảnh tạo bằng `node store/make.js` (biểu tượng 512 px, ảnh nổi bật 1024 × 500, ảnh chụp điện thoại và máy tính bảng 7 inch, 10 inch).

## Trang thông tin (Store listing)

**Tên ứng dụng** (tối đa 30 ký tự)

```
Học Anh Văn
```

**Mô tả ngắn** (tối đa 80 ký tự)

```
Bé 3–9 tuổi học tiếng Anh qua trò chơi, hơn 2.500 từ và mẫu câu cùng nghé Moo
```

**Mô tả đầy đủ** (tối đa 4.000 ký tự)

```
Học Anh Văn giúp bé từ 3 đến 9 tuổi làm quen và nhớ tiếng Anh qua hình ảnh, giọng đọc và trò chơi, cùng chú nghé Moo dễ thương. Ba mẹ chọn tuổi của bé, app tự chọn bài vừa sức.

LUYỆN TỪ
• Bảng chữ cái 26 chữ, có tên chữ, từ mẫu và giọng đọc.
• 44 chủ đề gần gũi: từ nền tảng, con vật, đồ ăn, màu sắc, cơ thể, gia đình, trường học, nghề nghiệp, thời tiết, khủng long, nông trại...
• Hơn 2.500 từ, mỗi từ có hình minh họa, phiên âm, nghĩa tiếng Việt và câu ví dụ.
• Mỗi chủ đề có 200 bài chia thành nhiều chặng: học từ mới, đọc truyện tranh, rồi chơi để nhớ từ.

LUYỆN CÂU
• 25 chủ đề mẫu câu và hội thoại ba mẹ cùng bé.
• Bé tập nói thành câu hoàn chỉnh: gọi tên, miêu tả, hỏi đáp, kể chuyện.
• 32 trò luyện câu: xếp từ thành câu, điền từ, nối hỏi với đáp, đúng hay sai, câu cá xếp câu...

HƠN 100 TRÒ CHƠI
Chọc bong bóng, câu cá, lật thẻ, mê cung, lô tô, xây tháp, ô chữ, sút bóng, nhịp trống, đập niêu, rồng rắn lên mây, thi tài hai bạn trên cùng một máy...

DÀNH CHO BA MẸ
• Góc ba mẹ xem bé đã làm bao nhiêu bài, thuộc bao nhiêu từ, từ nào bé hay nhầm; chỉnh tuổi, tốc độ và cách đọc (rõ từng từ hoặc liền mạch).
• Sổ từ để tra lại mọi từ, có hình và giọng đọc.
• Sao, cúp và sổ hình dán giúp bé hứng thú mỗi ngày.

AN TOÀN CHO BÉ
• Không quảng cáo, không mua hàng trong app, không cần tài khoản.
• Không thu thập thông tin của bé; tiến độ chỉ lưu trên máy.
• Chạy không cần Internet, dùng được cả trên máy tính bảng.

Giọng đọc tiếng Anh dùng bộ đọc có sẵn trên máy (Dịch vụ lời nói của Google). Nếu máy chưa đọc được, vào Cài đặt → Hệ thống → Ngôn ngữ → Đầu ra chuyển văn bản thành giọng nói và tải giọng tiếng Anh.
```

**Danh mục:** Ứng dụng → Giáo dục (Education). Thẻ gợi ý: Học ngôn ngữ, Giáo dục trẻ em.

**Email liên hệ:** email của tài khoản nhà phát triển (bắt buộc, hiện công khai trên trang Play).

**Chính sách quyền riêng tư:** `https://dansfg.github.io/LEN/privacy.html` (trang `privacy.html` trong kho này; cần đẩy code lên GitHub và bật GitHub Pages để link hoạt động).

## Nội dung ứng dụng (App content)

| Mục | Trả lời |
| --- | --- |
| Chính sách quyền riêng tư | Link ở trên |
| Quyền truy cập ứng dụng | Mọi chức năng dùng được, không cần đăng nhập hay quyền đặc biệt |
| Quảng cáo | Không, app không chứa quảng cáo |
| Phân loại nội dung | Làm bảng câu hỏi IARC, danh mục "Giáo dục" hoặc "Tất cả các loại khác"; trả lời Không cho bạo lực, nỗi sợ, cờ bạc, ngôn từ thô tục, nội dung người dùng tạo, chia sẻ vị trí, mua hàng số. Kết quả thường là "Mọi lứa tuổi" / PEGI 3 |
| Đối tượng mục tiêu | 5 tuổi trở xuống, 6–8 tuổi, 9–12 tuổi. App dành cho trẻ em nên phải theo chính sách Gia đình (Families) |
| Ứng dụng tin tức | Không |
| Theo dõi liên hệ COVID-19 | Không |
| Bảo mật dữ liệu (Data safety) | App **không thu thập** dữ liệu người dùng và **không chia sẻ** dữ liệu với bên thứ ba. Câu "mã hóa khi truyền" và "yêu cầu xóa dữ liệu" không áp dụng vì không thu thập |
| Ứng dụng của chính phủ | Không |
| Tính năng tài chính | Không |
| Sức khỏe | Không |

## Phát hành

1. **Thiết lập → Ký ứng dụng:** dùng Play App Signing (Google giữ khóa ký). Tệp AAB đã được ký bằng khóa tải lên trong `~/nghe-moo-key/`.
2. Tải AAB (`node android/build.js` → `android/build/HocAnhVan.aab`) lên **Kiểm thử nội bộ** trước, cài thử qua Play.
3. Tài khoản cá nhân tạo sau ngày 13/11/2023 phải **kiểm thử kín** với ít nhất 12 người thử liên tục 14 ngày, rồi mới được xin phát hành chính thức.
4. Mỗi lần tải bản mới, mã phiên bản phải lớn hơn bản trước. Script tự tăng theo số commit, nên hãy commit thay đổi trước khi build.
