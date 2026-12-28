# 9Meta

**Tiếng Việt** · [English](README.en.md)

<p align="center">
  <img src="icon.png" width="72" height="72" alt="9Meta" />
</p>

<p align="center">
  <strong>9Meta</strong> — ứng dụng desktop quản lý đa tài khoản Zalo, Messenger, Fanpage, Telegram, WhatsApp và các nền tảng chat phổ biến.
</p>

<p align="center">
  <a href="https://t.me/tiodev71">💬 Telegram</a> ·
  <a href="https://www.facebook.com/tiodev71/">📘 Facebook</a>
</p>

---

## Giới thiệu

**9Meta** là ứng dụng quản lý nhiều tài khoản chat trên desktop, được xây dựng bằng Electron/Chromium. Ứng dụng tập trung vào năng suất cho người dùng nhiều tài khoản: tách dữ liệu từng profile, quản lý CRM mini, gửi campaign Zalo, quick replies, AI rewrite, dashboard và các công cụ tiện ích khi chăm sóc khách hàng.

### Đăng nhập Zalo trong 9Meta

**Bạn đăng nhập trực tiếp trên [Zalo Web](https://chat.zalo.me/) trong cửa sổ 9Meta.** Zalo xác thực tài khoản và quyết định khi nào cần xác minh lại. 9Meta không có máy chủ đăng nhập Zalo riêng và không bỏ qua bước xác thực của Zalo.

9Meta mở trang web bằng Electron/Chromium, dùng một vùng lưu trữ riêng cho từng hồ sơ và lưu cookie trên máy để duy trì phiên. Bạn có thể chuyển giữa các tài khoản đã đăng nhập. [MCP](MCP.md) hoạt động độc lập với quá trình đăng nhập.

9Meta còn có các tính năng riêng như lấy tên cuộc trò chuyện để điền CRM, chặn trạng thái đã xem hoặc đang nhập và gửi tin theo chiến dịch. Bạn có thể xem cách triển khai trong [main.js](main.js) và [preload.js](preload.js).

> **Trước khi đăng nhập** · 9Meta là ứng dụng bên thứ ba. Đăng nhập thành công không có nghĩa là Zalo đã chấp thuận ứng dụng. Hãy xem mục 4.5 và 4.7 trong [Điều khoản sử dụng Zalo](https://zalo.me/zalo/dieukhoan/) và quy định của từng nền tảng. Tài khoản có thể bị hạn chế.
>
> [Điều khoản](TERMS.md) · [Quyền riêng tư](PRIVACY.md) · [Giới hạn trách nhiệm](DISCLAIMER.md) · [Báo lỗi bảo mật](SECURITY.md) · [Giấy phép MIT](LICENSE) · [Ghi công và giấy phép bên thứ ba](THIRD_PARTY_NOTICES.md)
>
> **Phiên bản** · README mô tả nhánh `main`. Bản [v1.9.0](https://github.com/Tio-dev71/9Meta/releases/tag/v1.9.0) chưa có mặc định gửi thủ công cho Campaign mới, bước xác nhận trước khi chạy Campaign và AI Rewrite, hay mục **Điều khoản, quyền riêng tư và giấy phép** trong menu khay hệ thống.

### Ghi công

Phiên bản đầu tiên của **9Meta**, khi đó mang tên **Dép Lào**, được phát triển dựa trên [Messlỏ cho Windows](https://github.com/nct88/MessengerMulti-Windows) của **[Nguyễn Công Trường (nct88)](https://github.com/nct88)**. 9Meta vẫn sử dụng một số đoạn mã từ Messlỏ trong ứng dụng desktop và trang giới thiệu dự án. Cảm ơn anh Trường đã chia sẻ mã nguồn để dự án có được nền tảng ban đầu.

<p align="center">
  <img src="preview.png" alt="9Meta Preview" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.3);"/>
</p>

---

## Tính năng chính

### 1. Quản lý đa tài khoản

- Tạo nhiều profile đăng nhập riêng biệt.
- Mỗi profile dùng session/partition riêng, hạn chế trộn dữ liệu đăng nhập.
- Hỗ trợ đặt tên, avatar, proxy và nền tảng cho từng profile.
- Chuyển nhanh giữa các tài khoản bằng sidebar bên trái.
- Badge thông báo chưa đọc theo từng profile.

### 2. Hỗ trợ nhiều nền tảng

9Meta hỗ trợ các nền tảng chat phổ biến:

- Zalo
- Messenger
- Fanpage/Facebook
- Telegram
- WhatsApp
- Teams
- Gmail

> **Lưu ý:** Một số tính năng nâng cao như gửi hàng loạt campaign hiện chỉ áp dụng cho **Zalo**.

### 3. Workspace tách dữ liệu

- Tạo nhiều workspace khác nhau.
- Mỗi workspace lưu riêng:
  - danh sách profile
  - CRM contacts
  - quick replies
  - campaigns
  - analytics events
  - AI settings
- Phù hợp khi tách dữ liệu theo dự án, khách hàng, đội nhóm hoặc nhóm tài khoản.

### 4. Dashboard / Analytics

Dashboard hiển thị nhanh:

- số lượng profile
- số CRM contacts
- số campaigns
- số quick replies
- lịch sử downloads
- activity/events gần đây
- số lệnh gửi và lượt lỗi, không xác nhận người nhận đã nhận tin

### 5. CRM mini theo profile

- Mỗi contact CRM được gắn với profile cụ thể.
- Trường thông tin hỗ trợ:
  - tên khách hàng
  - số điện thoại
  - trạng thái
  - tags
  - ghi chú nội bộ
- Có thể lấy nhanh snapshot từ tab chat hiện tại để điền CRM.
- Dùng CRM làm nguồn target cho campaign Zalo.

### 6. Campaign Zalo / gửi tin nhắn hàng loạt

Tính năng campaign hiện được giới hạn cho **Zalo**.

Hỗ trợ các chế độ:

- **Gửi qua tất cả tài khoản Zalo**
  - Lần lượt chuyển qua từng profile Zalo trong workspace.
  - Gửi nội dung vào hội thoại Zalo đang mở sẵn của từng tài khoản.
  - Có delay ngẫu nhiên giữa các lần gửi.
  - Có log theo từng tài khoản.

- **Gửi ở Zalo account hiện tại**
  - Gửi tin nhắn bằng profile Zalo đang active.
  - Phù hợp khi bạn chỉ dùng một tài khoản Zalo cho campaign.

- **Assist – tự gửi thủ công**
  - Đây là lựa chọn mặc định cho chiến dịch mới. Ứng dụng ghi nhật ký để bạn tự kiểm tra và gửi từng tin.

Campaign hỗ trợ:

- tên chiến dịch
- nội dung tin nhắn
- delay min/max
- giới hạn target/contact
- pause campaign
- stop campaign
- log sent/failed

> **Quan trọng:** Mode gửi qua tất cả tài khoản Zalo hiện gửi vào **hội thoại đang mở sẵn** của từng tài khoản. Nếu muốn tự tìm contact, tự mở đúng hội thoại theo số điện thoại/tên rồi gửi, cần phát triển thêm phase tự động tìm kiếm/open chat.

### 7. Quick Replies

- Lưu các mẫu tin nhắn thường dùng.
- Gõ shortcut dạng `/1`, `/2`, `/3`... trong ô chat rồi Enter để chèn/gửi nhanh mẫu tin.
- Có popup gợi ý khi gõ `/`.
- Quick replies được lưu theo workspace.

### 8. AI Quick Reply / Rewrite

- Cấu hình AI endpoint, API key và model.
- Viết lại nội dung tin nhắn theo nhiều mục tiêu.
- Copy nhanh kết quả AI.
- Lưu kết quả AI thành quick reply.

Ví dụ dùng AI để:

- viết lại tin nhắn bán hàng tự nhiên hơn
- làm nội dung ngắn gọn hơn
- làm nội dung lịch sự hơn
- tạo phản hồi chăm sóc khách hàng

### 9. Chống seen / typing

- Có tùy chọn chặn seen.
- Có tùy chọn chặn typing.
- Hỗ trợ nhiều nền tảng tùy theo API/DOM thực tế.

### 10. Quyền truy cập của trang web

9Meta có thể tự cấp một số quyền ở cấp trình duyệt cho trang web, gồm micro, camera, clipboard và truy cập tệp. Chỉ mở trang đáng tin cậy và kiểm tra các yêu cầu quyền của hệ điều hành. Xem [quyền riêng tư](PRIVACY.md).

### 11. Downloads manager

- Theo dõi file đang tải.
- Hiển thị trạng thái tải.
- Mở file sau khi tải xong.
- Mở thư mục chứa file.
- Xóa item khỏi danh sách downloads.

### 12. Lock app / bảo mật

- Khóa ứng dụng bằng mật khẩu.
- Hỗ trợ lock khi khởi động.
- Phím tắt nhanh khóa app: `Ctrl/Cmd + L`.

### 13. Tiện ích cửa sổ

- Dark mode / light mode.
- Zoom in / zoom out.
- Fullscreen.
- Always on top.
- Reload tab.
- System tray.
- Auto updater.

---

### 14. MCP & Hermes

9Meta có thể cung cấp công cụ chỉ đọc cho trợ lý AI (Server) và kết nối tới một máy chủ MCP khác (Host). Hai chiều hoạt động độc lập hoặc cùng lúc. Hermes Agent là tích hợp tùy chọn, chạy ở tiến trình riêng.

**Thử ngay trên máy, không cần tài khoản AI**

1. Mở **Bảng công cụ → MCP & Hermes → Server**.
2. Chọn một profile, đánh dấu **CRM** rồi bấm **Cấp quyền đọc**.
3. Bấm **Thử trong Host**. Chọn `9meta_get_crm_summary`, giữ tham số `{}`, bấm **Xem lại và gọi** rồi xác nhận.
4. Kiểm tra các bộ đếm khách hàng. Dùng **Ngắt tất cả** để đóng cả hai chiều, thu hồi khóa và xóa nhật ký trong bộ nhớ.

Xem [hướng dẫn cấu hình MCP và Hermes](MCP.md) để kết nối agent, phân quyền và xử lý lỗi.

## Cách sử dụng

### 1. Chạy ứng dụng ở môi trường dev

Khuyến nghị Node.js 22 như môi trường CI. Có thể chạy `npm ci` để cài đúng phiên bản trong lockfile và `npm test` để kiểm thử MCP.

Cài dependencies:

```bash
npm install
```

Chạy app:

```bash
npm start
```

### 2. Build ứng dụng

Build Windows:

```bash
npm run build
```

Build macOS:

```bash
npm run build:mac
```

Build bản portable Windows:

```bash
npm run build:portable
```

---

## Hướng dẫn dùng nhanh

### Thêm tài khoản mới

1. Bấm nút **+** ở sidebar.
2. Nhập tên tài khoản.
3. Chọn nền tảng, ví dụ `Zalo`.
4. Có thể thêm proxy/avatar nếu cần.
5. Bấm **Lưu**.
6. Đăng nhập tài khoản trong tab vừa tạo.

### Chuyển tài khoản

- Bấm vào avatar/profile ở sidebar bên trái.
- App sẽ chuyển sang BrowserView/session của profile đó.

### Sửa hoặc xóa tài khoản

- Click chuột phải vào profile trong sidebar.
- Sửa tên, nền tảng, proxy hoặc avatar.
- Có thể xóa profile nếu workspace còn nhiều hơn 1 profile.

### Tạo workspace

1. Bấm nút **Workspace**.
2. Nhập tên workspace mới.
3. Bấm tạo workspace.
4. App sẽ chuyển sang workspace mới với dữ liệu riêng.

### Dùng CRM mini

1. Chọn profile cần quản lý khách hàng.
2. Bấm **CRM**.
3. Nhập thông tin contact:
   - tên
   - số điện thoại
   - trạng thái
   - tags
   - ghi chú
4. Bấm **Lưu contact**.

Nếu đang mở sẵn một hội thoại, có thể dùng nút lấy snapshot tab hiện tại để điền nhanh thông tin.

### Tạo campaign Zalo

1. Chọn một profile nền tảng **Zalo**.
2. Bấm **Campaign**.
3. Nhập tên chiến dịch.
4. Nhập nội dung tin nhắn.
5. Chọn delay min/max.
6. Chọn giới hạn target.
7. Chọn mode gửi:
   - `Gửi qua tất cả tài khoản Zalo`
   - `Gửi ở Zalo account hiện tại`
   - `Assist – tự gửi thủ công`
8. Bấm **Tạo campaign Zalo**.
9. Chọn campaign vừa tạo.
10. Bấm **Chạy campaign chọn**. Đọc kỹ chế độ gửi, tài khoản, người nhận và nội dung trước khi xác nhận.

> Tìm theo tên có thể nhầm người trùng tên. Chế độ tự tìm sẽ bỏ qua nếu không xác nhận được tên hội thoại. Khi chưa chắc chắn, chọn Assist.

### Dùng Quick Replies

1. Bấm **Quick Replies**.
2. Thêm mẫu tin nhắn.
3. Trong ô chat, gõ `/1`, `/2`, `/3`... tương ứng với thứ tự mẫu.
4. Nhấn Enter để dùng mẫu.

### Dùng AI Rewrite

1. Bấm **AI**.
2. Nhập AI endpoint.
3. Nhập API key.
4. Nhập model, ví dụ `gpt-4o-mini`.
5. Nhập nội dung cần viết lại.
6. Chọn mode rewrite.
7. Bấm **Chạy AI**, kiểm tra nơi nhận và xác nhận gửi. Chỉ dùng HTTPS hoặc HTTP trên máy này. Bấm **Lưu cấu hình** nếu muốn lưu khóa chưa mã hóa vào workspace.
8. Copy kết quả hoặc lưu thành quick reply.

### Khóa app

- Bấm nút khóa trên giao diện, hoặc dùng phím tắt:

```text
Ctrl/Cmd + L
```

Lần đầu khóa app, bạn sẽ được yêu cầu tạo mật khẩu.

---

## Lưu ý an toàn khi dùng campaign

- Chỉ liên hệ người đồng ý nhận tin. Tôn trọng yêu cầu ngừng liên hệ và [điều khoản Zalo](https://zalo.me/zalo/dieukhoan/).
- Kiểm tra hội thoại đang mở ở từng tài khoản trước khi dùng chế độ nhiều tài khoản.
- Nhật ký không xác nhận tin đã đến nơi. Tạm dừng hoặc dừng không thu hồi được lệnh gửi đã chuyển cho nền tảng.

---

## Tech stack

- Electron
- Chromium BrowserView
- HTML
- CSS
- JavaScript
- electron-builder
- electron-updater

---

## Người phát triển 9Meta

**Nguyễn Đình Thọ / Tiodev71**

- Telegram: <https://t.me/tiodev71>
- Facebook: <https://www.facebook.com/tiodev71/>

---

## Giấy phép

9Meta được phát hành theo giấy phép MIT. Phần mã kế thừa từ [Messlỏ](https://github.com/nct88/MessengerMulti-Windows/blob/61d1f8e51d981131e5bc2b07f27a2ca6f06552de/package.json#L60-L61) thuộc bản quyền © 2026 truong.it (Nguyễn Công Trường).

<details>
<summary>Toàn văn giấy phép MIT của phần mã kế thừa từ Messlỏ</summary>

MIT License

Copyright (c) 2026 truong.it

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

</details>
