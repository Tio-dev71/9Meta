# Dùng MCP và Hermes trong 9Meta

Mở **Bảng công cụ → MCP & Hermes**. Mỗi lần mở ứng dụng, Server ở trạng thái tắt. Host và Hermes đều hoạt động được khi Server tắt. Bạn cần bật Server khi muốn cấp quyền đọc dữ liệu 9Meta cho một ứng dụng khác.

## Thử trên cùng máy

1. Trong **Server**, chọn một profile mẫu và bật **CRM**. Chọn **Cấp quyền đọc**.
2. Bấm **Thử trong Host** để tự điền địa chỉ và khóa nội bộ. Thao tác này thay thế kết nối Host đang dùng.
3. Chọn `9meta_search_contacts` rồi nhập `{"status":"hot","limit":5}`. Bấm **Xem lại và gọi**, kiểm tra tên công cụ, đích và nội dung JSON trước khi xác nhận.
4. Chọn `9meta_get_crm_summary` và gọi với `{}` để xem thống kê, kể cả khi CRM đang trống.
5. Trong **Server**, chọn profile rồi **Thu hồi**. Các ứng dụng giữ khóa cũ sẽ không thể tiếp tục dùng khóa đó. Dùng **Ngắt tất cả** để đóng mọi kết nối của 9Meta và xóa nhật ký phiên.

## Quyền đọc

Server dùng Streamable HTTP trên cổng ngẫu nhiên của `127.0.0.1`. Chỉ client trên cùng máy có khóa Bearer phù hợp mới truy cập được. Server từ chối yêu cầu có Origin của trình duyệt. Mỗi profile có một khóa đang hoạt động. Có thể cấp quyền đồng thời cho nhiều profile trong cùng workspace. Nếu chia sẻ một khóa cho nhiều agent thì thu hồi khóa sẽ ngắt quyền của tất cả agent dùng khóa đó.

| Quyền | Tool | Dữ liệu trả về |
| --- | --- | --- |
| Mặc định sau khi cấp quyền | `9meta_list_profiles` | ID, tên, nền tảng của đúng một profile |
| CRM | `9meta_search_contacts` | ID, tên, trạng thái, tag. Hỗ trợ `query` và `status` |
| CRM | `9meta_get_crm_summary` | Tổng số khách hàng và số khách theo trạng thái |
| Tin mẫu | `9meta_list_quick_replies` | Nội dung mẫu dùng chung trong cả workspace |
| Chiến dịch | `9meta_list_campaigns` | Tên, ID, chế độ, trạng thái và số lượt thao tác theo profile |
| Chiến dịch | `9meta_get_campaign_report` | Thông tin chiến dịch theo `id` |

Các danh sách CRM, tin mẫu và chiến dịch nhận `offset` từ 0, `limit` từ 1 đến 50, mặc định 20. Dùng `nextOffset` cho trang kế tiếp. Các trạng thái CRM gồm `new`, `hot`, `follow`, `bought`, `blacklist`. Trong báo cáo, `sendCommands` đếm lệnh gửi, `assisted` đếm lượt hỗ trợ thủ công và `failed` đếm lỗi. Các chỉ số này không xác nhận người nhận đã nhận tin.

Server không có công cụ ghi CRM, đọc lịch sử chat, tự gửi tin hoặc chạy chiến dịch. Trường số điện thoại, ghi chú riêng, khóa AI, proxy và cookie không nằm trong kết quả. Nội dung tự nhập như tên, tag và mẫu trả lời vẫn có thể chứa dữ liệu nhạy cảm.

## Dùng Hermes Agent

### Để Hermes gọi 9Meta

1. Cài đặt và cấu hình [Hermes Agent](https://hermes-agent.nousresearch.com/) riêng trên cùng máy. Chọn mô hình phù hợp trong Hermes.
2. Trong **Server**, cấp quyền cho profile rồi bấm **Sao chép cho Hermes**. Dán YAML vào `~/.hermes/config.yaml` của agent. Nếu có sẵn `mcp_servers`, chỉ thêm mục con `nine_meta` vào khối đó. Khi thêm profile khác, đặt tên khác cho mục con, chẳng hạn `nine_meta_shop_2`.
3. Khởi động lại phiên Hermes hoặc dùng `/reload mcp` nếu phiên bản đang dùng hỗ trợ. Thử yêu cầu “Dùng công cụ 9Meta để thống kê khách hàng theo trạng thái”.
4. **Sao chép JSON** dành cho client chấp nhận cấu hình `mcpServers` kèm `url` và `headers`. Một số client có định dạng riêng.

Cấu hình trong clipboard có khóa truy cập. Chỉ dán vào ứng dụng tin cậy, tránh lưu lên Git hoặc chia sẻ qua ảnh chụp. Việc đóng bảng công cụ hay thu nhỏ ứng dụng xuống khay vẫn giữ phiên. Khóa hết hạn khi cập nhật quyền, thu hồi, đổi workspace, xóa profile, khóa ứng dụng, tải lại giao diện hoặc thoát. Sau khi cấp lại, hãy sao chép cấu hình mới và nạp lại trong agent.

### Để 9Meta gửi tác vụ cho Hermes

Theo [hướng dẫn API Server của Hermes](https://hermesagent.com/docs/user-guide/features/api-server), bật `API_SERVER_ENABLED=true` và đặt `API_SERVER_KEY` riêng trong môi trường Hermes, sau đó chạy `hermes gateway`. Giữ Gateway trên loopback. Trong thẻ **Hermes**, nhập khóa Gateway, kiểm tra địa chỉ mặc định `http://127.0.0.1:8642/v1/chat/completions`, nhập tác vụ và xác nhận.

Hai loại khóa khác nhau. Khóa trong YAML cấp quyền đọc 9Meta. Khóa Gateway cho phép gửi tác vụ đến Hermes. Mỗi tác vụ gửi một tin nhắn độc lập. Hermes có thể dùng công cụ riêng theo cấu hình của nó. 9Meta không quản lý quyền của những công cụ đó. Ngắt kết nối không hoàn tác tác vụ mà Gateway đã nhận. Xem thêm [cấu hình MCP của Hermes](https://hermesagent.com/docs/user-guide/features/mcp).

## Dùng 9Meta làm Host

- Nhập URL Streamable HTTP chính xác và Bearer token nếu cần. Chấp nhận HTTPS hoặc HTTP loopback. Không dùng URL chứa thông tin đăng nhập, query, fragment hoặc chuyển hướng. Bản này kết nối từng máy chủ một, chưa hỗ trợ OAuth tương tác hoặc khởi chạy lệnh stdio.
- Chọn công cụ và xem lược đồ tham số. Máy chủ bên ngoài có thể cung cấp thao tác ghi hoặc xóa. Chỉ xác nhận khi hiểu tác động. Đầu ra hiển thị dạng JSON hoặc văn bản.
- **AI điền tham số** gửi câu hỏi, tên, mô tả và lược đồ của công cụ đã chọn đến endpoint đã lưu trong **AI Rewrite**. Hãy kiểm tra JSON được đề xuất rồi quyết định có gọi hay không.
- **Gửi kết quả cho AI tóm tắt** cần xác nhận riêng. Kết quả hiển thị có thể chứa thông tin khách hàng. Không bật chia sẻ nếu chưa được phép. Các bước thủ công không cần AI Rewrite.
- Thẻ **Nhật ký** giữ tối đa 50 sự kiện trong bộ nhớ. Kiểm tra cấu hình lưu lịch sử của từng dịch vụ bên ngoài trước khi kết nối dữ liệu thật.

## Kiểm thử cho người phát triển

Chạy `npm ci` với Node.js 22, `npm test`, sau đó `npm start`. Bộ kiểm thử dùng dữ liệu mẫu, máy chủ HTTP cục bộ và Gateway giả lập. Thử thêm việc đổi workspace và khóa app khi có kết nối. Sau khi mở khóa, Server phải ở trạng thái tắt và Host phải chưa kết nối.
