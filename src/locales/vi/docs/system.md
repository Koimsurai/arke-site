# Arke thay đổi gì trên máy bạn

Nhiều người lo một trình quản lý tệp mới sẽ làm loạn hệ thống, nên đây là tất cả những chỗ Arke đụng đến. Những tính năng bạn chưa bật thì không thay đổi gì cả.

## Tệp nằm ở đâu

Cài đặt, mục yêu thích và không gian làm việc nằm trong `%APPDATA%\Arke`. Chỉ mục tìm kiếm, nhật ký và các bản cập nhật đã tải thì lớn hơn và không cần sao lưu, nên được để riêng trong `%LOCALAPPDATA%\Arke`.

Mật khẩu SFTP, WebDAV và FTP không bao giờ bị ghi ra tệp. Chúng chỉ được lưu khi bạn đánh dấu “Ghi nhớ”, và lưu trong Bộ quản lý Tín liệu (Credential Manager) của chính Windows.

## Những tính năng nào thay đổi Windows

| Tính năng | Thay đổi gì |
| --- | --- |
| Khởi động khi tôi đăng nhập Windows | Thêm một lối tắt trong thư mục Khởi động (Startup) |
| Hiển thị Arke trong menu Bắt đầu | Thêm một lối tắt trong menu Bắt đầu |
| Bản cài đặt | Thêm một mục trong Cài đặt › Ứng dụng của Windows. Chỉ cần quyền quản trị viên khi cài cho tất cả người dùng |
| Cập nhật trực tiếp (dịch vụ nền) | Thêm một dịch vụ tên là `ArkeIndex`. Dịch vụ này đọc tên tệp và nhật ký thay đổi của ổ đĩa, không bao giờ đọc nội dung tệp |
| Mở thư mục bằng Arke | Đổi cách mở thư mục trong tài khoản của bạn. Các giá trị cũ được sao lưu trước |

Khi bật mục cuối, Windows còn hỏi quyền quản trị viên thêm một lần, để những chương trình vốn chạy với quyền cao hơn, như Task Manager, cũng mở được thư mục trong Arke. Nếu bạn chọn Không, mọi thứ khác vẫn hoạt động, chỉ vài chương trình đó tiếp tục dùng File Explorer.

Nếu muốn xem từng khóa registry một, có [danh sách đầy đủ bằng tiếng Anh](https://github.com/Koimsurai/Arke/blob/main/docs/system-changes.md).

## Khi nào Arke lên mạng

Chỉ khi kiểm tra và tải bản cập nhật. Cả hai đều kết nối đến GitHub, và bạn tắt được. Ngoài ra, Arke chỉ kết nối khi chính bạn mở một thư mục chia sẻ trên mạng, SFTP, WebDAV hoặc FTP.

Arke không thu thập dữ liệu sử dụng, nên mình không biết bạn dùng Arke ra sao. Khi có gì đó hỏng, mình thật sự cần bạn báo cho mình.

## Trả mọi thứ về như cũ

Nếu không muốn dùng Arke nữa, Arke có thể hoàn tác tất cả những thay đổi trên. Cách làm có trong [Cập nhật và gỡ Arke](/docs/update#Gỡ-Arke).
