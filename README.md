# Nghé Moo học tiếng Anh

Ứng dụng web giúp bé 3–9 tuổi học tiếng Anh qua trò chơi.

- **3 độ tuổi:** 3–4 tuổi (nhìn và nghe), 5–6 tuổi (bắt đầu đọc, đánh vần), 7–9 tuổi (đánh vần nhanh, xếp câu). Chọn khi mở app lần đầu.
- **39 chủ đề, khoảng 2.300 từ** kèm nghĩa tiếng Việt, phiên âm và câu ví dụ.
- **200 bài mỗi chủ đề:** 10 chặng, mỗi chặng 20 bài, các trò được chọn theo độ tuổi và theo từ của chặng.
- **100 kiểu chơi:** chọc bong bóng, lật thẻ, mê cung, câu cá, ô chữ, sút bóng, nhịp trống, úp ly, cờ thang, nghe viết, cào thẻ, bắt đom đóm, phóng tên lửa, băng chuyền, đập niêu, bowling, đi chợ, nhảy lò cò, nước dâng, quẹt thẻ, đô-mi-nô, cờ ca-rô, vòng quay, tô màu, tô chữ, tưới cây, chụp ảnh, đố vui truyền hình, gõ chữ rơi, snap, cặp tiếng, đàn piano, người tuyết, thổi nến, pháo hoa, kéo co, lặn biển, bếp của Moo, thám tử chữ, Moo đánh vần, xếp ABC...
- **Thi tài hai bạn:** bé chơi cùng ba mẹ hoặc anh chị trên một máy, mỗi người một nửa màn hình (trong Góc trò chơi).
- **Góc trò chơi** để chơi tự do, **Sổ từ** để tra từ, **Góc phụ huynh** xem tiến độ.
- Tiến độ lưu ngay trên máy (localStorage), không cần tài khoản.

## Chạy thử

App là HTML, CSS và JavaScript thuần, không cần cài đặt hay build. Mở bằng một máy chủ tĩnh bất kỳ, ví dụ:

```
npx serve .
```

rồi vào địa chỉ máy chủ in ra. Cũng có thể bật GitHub Pages cho kho này để có link chơi trực tuyến.

## Cấu trúc

- `index.html`: trang chính
- `style.css`: giao diện
- `js/data.js`, `js/units.js`, `js/vocab.js`, `js/words/`: chủ đề và từ vựng
- `js/art.js`: hình vẽ
- `js/core.js`, `js/games.js`, `js/arcade.js`, `js/party.js`, `js/fun.js`, `js/more.js`, `js/more2.js`, `js/more3.js`: các trò chơi
- `js/lessons.js`: xếp bài cho từng chặng
- `js/screens.js`: các màn hình
