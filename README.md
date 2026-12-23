# Nghé Moo học tiếng Anh

Ứng dụng web giúp bé 3–9 tuổi học tiếng Anh qua trò chơi.

- **3 độ tuổi:** 3–4 tuổi (nhìn và nghe), 5–6 tuổi (bắt đầu đọc, đánh vần), 7–9 tuổi (đánh vần nhanh, xếp câu). Chọn khi mở app lần đầu.
- **Bảng chữ cái** 26 chữ (`js/abc.js`).
- **Giọng đọc rõ từng từ:** câu được đọc rời từng từ, có quãng nghỉ; ba mẹ đổi sang đọc liền mạch trong Góc ba mẹ.
- **44 chủ đề, hơn 2.500 từ** kèm nghĩa tiếng Việt, phiên âm và câu ví dụ.
- **200 bài mỗi chủ đề:** 10 chặng, mỗi chặng 20 bài, các trò được chọn theo độ tuổi và theo từ của chặng.
- **100 kiểu chơi:** chọc bong bóng, lật thẻ, mê cung, câu cá, ô chữ, sút bóng, nhịp trống, úp ly, cờ thang, nghe viết, cào thẻ, bắt đom đóm, phóng tên lửa, băng chuyền, đập niêu, bowling, đi chợ, nhảy lò cò, nước dâng, quẹt thẻ, đô-mi-nô, cờ ca-rô, vòng quay, tô màu, tô chữ, tưới cây, chụp ảnh, đố vui truyền hình, gõ chữ rơi, snap, cặp tiếng, đàn piano, người tuyết, thổi nến, pháo hoa, kéo co, lặn biển, bếp của Moo, thám tử chữ, Moo đánh vần, xếp ABC...
- **Mẫu câu giao tiếp (phần riêng):** mỗi chủ đề có 6 nhóm mẫu câu: gọi tên, miêu tả, ra lệnh, sở hữu và vị trí, hỏi đáp và cảm xúc, hội thoại ba mẹ và bé. Mỗi câu có khung để thay từ, nghĩa tiếng Việt, ngữ cảnh và thì (hiện tại đơn, hiện tại tiếp diễn, quá khứ đơn, tương lai gần). Kèm 32 trò luyện câu riêng: nhắn tin cùng mẹ, con sẽ nói gì, cỗ máy thời gian, bóng bàn hỏi đáp, cắt câu, xếp truyện tranh, Moo bảo, lắp ráp câu, xếp từ thành câu, điền từ, nghe và chọn câu, nối câu với nghĩa, nối hỏi với đáp, đúng hay sai, săn từ vựng, ráp chữ, bóng bay chữ, toa tàu, dấu câu, trả lời Yes/No, sửa câu sai, lật thẻ câu, nhanh tay 60 giây, hỏi hay kể, từ nhỏ is/are/a/an, bingo hình, câu cá xếp câu, câu nào đúng, điền lời thoại... Đủ cả 25 chủ đề (14 chủ đề Cụ thể, 11 chủ đề Trừu tượng), gần 1.800 câu mẫu và 101 đoạn hội thoại.
- **Thi tài hai bạn:** bé chơi cùng ba mẹ hoặc anh chị trên một máy, mỗi người một nửa màn hình (trong Góc trò chơi).
- **Góc trò chơi** để chơi tự do, **Sổ từ** để tra từ, **Góc phụ huynh** xem tiến độ.
- Tiến độ lưu ngay trên máy (localStorage), không cần tài khoản.

## Chạy thử

App là HTML, CSS và JavaScript thuần, không cần cài đặt hay build. Mở bằng một máy chủ tĩnh bất kỳ, ví dụ:

```
npx serve .
```

rồi vào địa chỉ máy chủ in ra. Cũng có thể bật GitHub Pages cho kho này để có link chơi trực tuyến.

## Đóng gói

**itch.io:** nén `index.html`, `style.css` và thư mục `js` thành một tệp zip (index.html nằm ngay gốc zip), tải lên itch.io dạng HTML, chọn "This file will be played in the browser".

**Android: APK và AAB** (điện thoại, máy tính bảng Android 7.0 trở lên, chạy không cần mạng, nhắm Android 16 theo yêu cầu của Google Play): cần JDK 17+, Android SDK có `platforms;android-36`, `build-tools;36.1.0`, và `bundletool.jar` (https://github.com/google/bundletool/releases) đặt trong thư mục SDK. Không cần Android Studio hay Gradle.

```
node android/build.js
```

Kết quả ở `android/build/`: `HocAnhVan.apk` để cài thẳng vào máy, `HocAnhVan.aab` để tải lên Google Play Console. Lần đầu script tự tạo khóa ký app ở `~/nghe-moo-key/` (mật khẩu trong `pass.txt`): hãy giữ thư mục này. Các bản APK sau phải ký cùng khóa mới cài đè được bản cũ; với Google Play, đây là khóa tải lên (Play App Signing giữ khóa ký app thật). Mã phiên bản tự tăng theo số commit. Trong APK, giọng đọc dùng bộ đọc tiếng Anh của máy (Google Text-to-Speech) qua `window.NativeTTS`. Phông chữ lấy từ `android/fonts` (tải lại bằng `node android/get-fonts.js`); biểu tượng vẽ bằng `node android/make-icon.js`.

## Cấu trúc

- `index.html`: trang chính
- `style.css`: giao diện
- `js/data.js`, `js/units.js`, `js/vocab.js`, `js/words/`: chủ đề và từ vựng
- `js/art.js`: hình vẽ
- `js/core.js`, `js/games.js`, `js/arcade.js`, `js/party.js`, `js/fun.js`, `js/more.js`, `js/more2.js`, `js/more3.js`: các trò chơi
- `js/talk.js`, `js/talk2.js`: phần Mẫu câu giao tiếp và 32 trò luyện câu; `js/talk-<chủ đề>.js`: mẫu câu của từng chủ đề
- `js/lessons.js`: xếp bài cho từng chặng
- `js/screens.js`: các màn hình

**Trang Google Play:** nội dung chữ (tên, mô tả, câu trả lời phần Nội dung ứng dụng) ở `store/listing.md`; chính sách quyền riêng tư ở `privacy.html`. Biểu tượng 512 px, ảnh nổi bật và ảnh chụp màn hình tạo bằng `node store/make.js` (cần Edge hoặc Chrome), kết quả ở `store/out/`.

**Windows (exe):** chạy `node android/build.js` rồi `node windows/build.js`, kết quả ở `windows/build/HocAnhVan.exe`. App mở trong cửa sổ riêng bằng Edge hoặc Chrome có sẵn trên máy, không cần mạng.

**Học tiếp trên máy khác:** Góc ba mẹ → "Lưu tiến độ ra tệp" ở máy này, rồi "Nhận từ tệp" ở máy kia (Android, Windows, web đều dùng chung một loại tệp). Kết quả được gộp, không ghi đè. Mã ở `js/sync.js`.
