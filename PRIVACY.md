# Quyền riêng tư trong 9Meta

9Meta lưu dữ liệu làm việc trên máy. Các trang nhắn tin, dịch vụ cập nhật, proxy, máy chủ MCP và nhà cung cấp AI có thể nhận dữ liệu qua mạng. Hãy xem những gì từng tính năng sử dụng trước khi đăng nhập hoặc kết nối.

## Dữ liệu trên thiết bị

| Nơi lưu trong thư mục dữ liệu ứng dụng | Dữ liệu và mục đích |
| --- | --- |
| `settings.json` | Giao diện, tùy chọn, thông tin kiểm tra mật khẩu khóa và bản sao tin mẫu của workspace mặc định. |
| `workspaces/index.json` và `workspaces/<id>/data.json` | Tên workspace, hồ sơ, ảnh, URL tùy chỉnh, cấu hình proxy, tên và số điện thoại khách hàng, ghi chú, trạng thái, thẻ, mẫu tin, tên hội thoại gần đây, người nhận, nội dung và nhật ký chiến dịch, sự kiện dashboard và cấu hình AI đã lưu. |
| Phân vùng trình duyệt của từng hồ sơ | Cookie, bộ nhớ web và bộ nhớ đệm giúp duy trì đăng nhập. Với một số nền tảng, 9Meta thử lưu cookie phiên trong thời hạn đến một năm. Máy chủ có thể kết thúc phiên sớm hơn. |

**Khóa giao diện không mã hóa dữ liệu trên đĩa.** Khóa API đã lưu và mật khẩu proxy có thể đọc được trong JSON. Bảo vệ tài khoản hệ điều hành, thiết bị và bản sao lưu. Không chia sẻ thư mục dữ liệu. Các tệp đã tải xuống còn nằm tại nơi bạn lưu chúng.

## Những gì có thể rời khỏi máy

- **Đăng nhập và nhắn tin.** Dịch vụ web nhận thông tin đăng nhập, địa chỉ mạng, dữ liệu phiên, tin nhắn và tệp bạn gửi. Proxy do bạn chọn có thể thấy thông tin kết nối. 9Meta có thể đọc tên, ảnh đại diện, tiêu đề cuộc trò chuyện và tên các cuộc trò chuyện Zalo gần đây từ giao diện web. Tên người nhận có thể được dùng để tìm kiếm khi chạy Campaign.
- **Quyền của trang web.** Với một số trang, 9Meta có thể tự chấp thuận yêu cầu quyền ở cấp trình duyệt, gồm thông báo, camera, micro, clipboard và hệ thống tệp. Hệ điều hành có thể yêu cầu xác nhận riêng. Tin mẫu được chuyển vào trang chat hỗ trợ để gợi ý phím tắt. Không lưu bí mật trong tin mẫu.
- **AI Rewrite.** Khi bạn xác nhận, dịch vụ đã chọn nhận bản nháp, yêu cầu viết lại, tên mô hình và khóa xác thực. Chỉ dùng dữ liệu được phép chia sẻ. Xóa chi tiết nhận dạng không cần thiết. Chọn **Lưu cấu hình** nếu muốn giữ khóa trong workspace để dùng lại hoặc dùng với MCP Host.
- **MCP Server.** Mặc định tắt. Khi bật, máy chủ chỉ lắng nghe trên `127.0.0.1`. Ứng dụng có khóa được đọc hồ sơ và các nhóm dữ liệu bạn cấp, gồm tên, thẻ, trạng thái CRM, báo cáo chiến dịch hoặc tin mẫu của cả workspace. Không có công cụ đọc lịch sử chat hoặc tự gửi tin. Dữ liệu tự nhập có thể chứa thông tin riêng. Cấu hình sao chép vào clipboard có chứa khóa.
- **MCP Host và Hermes.** Khi kết nối, Host gửi thông tin kết nối và khóa nếu có tới máy chủ đã chọn. Lời gọi công cụ gửi tham số bạn duyệt. Gợi ý bằng AI có thể gửi mô tả, cấu trúc công cụ và yêu cầu. Tóm tắt gửi kết quả hiển thị. Hermes nhận tác vụ qua Gateway và có thể dùng mô hình, công cụ riêng. Kết nối cục bộ không ngăn agent chuyển dữ liệu ra ngoài. Nhật ký MCP trong bộ nhớ giữ tối đa 50 sự kiện. Xem [hướng dẫn MCP](https://github.com/Tio-dev71/9Meta/blob/main/MCP.md).
- **Cập nhật và hỗ trợ.** Bản cài có thể tự kiểm tra phiên bản tại `api.tiodev.io.vn`. Máy chủ có thể nhận địa chỉ IP và thông tin yêu cầu. Người duy trì nhận các nội dung bạn chủ động gửi qua GitHub hoặc kênh hỗ trợ. Issue công khai có thể được người khác đọc và sao chép.

Các bên nhận có thể lưu hoặc xử lý dữ liệu ở quốc gia khác theo chính sách riêng. Kiểm tra nơi xử lý, thời hạn lưu và quyền chia sẻ trước khi dùng dữ liệu thật. Việc bật tính năng trong app không thay thế sự đồng ý của người có dữ liệu khi cần sự đồng ý đó.

## Quản lý và xóa dữ liệu

1. Chỉnh sửa hoặc xóa liên hệ, chiến dịch, tin mẫu trong workspace liên quan. Xóa liên hệ không xóa tên đã lưu trong chiến dịch. Dữ liệu workspace có thể tồn tại qua các lần mở ứng dụng cho đến khi được xóa.
2. Dùng **Thu hồi** hoặc **Ngắt tất cả** trong MCP. Xóa cấu hình cũ trong ứng dụng nhận và dọn clipboard. Xóa khóa AI trong biểu mẫu rồi **Lưu cấu hình**. Lưu cấu hình cũng xóa bản sao khóa AI dùng chung trong localStorage của phiên bản cũ. Thu hồi khóa ở nhà cung cấp nếu đã lộ. Thao tác này không lấy lại bản sao đã chia sẻ.
3. Đăng xuất từng dịch vụ trước khi xóa hồ sơ. Xóa hồ sơ đóng tab nhưng có thể để lại cookie và tệp. Để xóa toàn bộ dữ liệu cục bộ, thoát hẳn ứng dụng, kiểm tra kỹ thư mục `userData` của 9Meta rồi xóa thư mục đó nếu không cần giữ bất kỳ workspace nào. Thư mục thường nằm trong `%APPDATA%` trên Windows hoặc `~/Library/Application Support/` trên macOS. Kiểm tra riêng các bản sao lưu và tệp tải xuống.
4. Với dữ liệu do đơn vị dùng 9Meta hoặc dịch vụ ngoài quản lý, liên hệ trực tiếp đơn vị đó. Với thông tin đã gửi cho người duy trì, nhắn riêng [Nguyễn Đình Thọ](https://t.me/tiodev71) để yêu cầu xem, sửa hoặc xóa. Không gửi mật khẩu, khóa hoặc toàn bộ dữ liệu để chứng minh yêu cầu. Xem [cách báo sự cố](SECURITY.md).

## English summary

Workspace files are local and unencrypted, including saved API keys and proxy credentials. Profile removal may leave browser sessions on disk. Sign out before removing a profile. Some browser permissions are automatically granted. Messaging sites, proxies and update servers receive network requests. AI providers, MCP tools and agents may receive customer data or transfer it abroad. Review the destination and permissions, redact sensitive fields and revoke unused credentials. Contact the relevant operator for external copies or the maintainer above for information you shared directly.
