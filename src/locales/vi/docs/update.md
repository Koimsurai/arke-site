# Cập nhật và gỡ Arke

Khoảng mỗi giờ một lần, Arke lên GitHub xem có phiên bản mới không. Nếu có, Arke tải về trong nền và chuyển sang bản mới vào lần tới bạn khởi động lại Arke. Mỗi phiên bản có gì mới đều ghi trong [nhật ký thay đổi](/changelog).

## Khi nào Arke không cập nhật

Arke không cập nhật khi bạn đang sao chép, và không tải về khi máy dùng mạng tính theo dung lượng, chẳng hạn mạng phát từ điện thoại.

Nếu không muốn tự động cập nhật chút nào, bạn tắt trong Cài đặt › Giới thiệu và cập nhật.

## Khi phần mềm diệt virus chặn Arke

Vì không có chữ ký số, phiên bản mới nào cũng trông như một tệp hoàn toàn lạ, và một số phần mềm diệt virus cứ chặn trước rồi mới hỏi. Nếu đang cập nhật giữa chừng mà bị chặn, Arke sẽ quay về phiên bản cũ và báo cho bạn. Hãy cho phép `arke.exe` trong phần mềm diệt virus rồi cập nhật lại.

## Gỡ Arke

Dùng “Gỡ Arke khỏi PC này” trong Cài đặt › Giới thiệu và cập nhật. Arke sẽ cho bạn xem trước những gì sắp bị xóa. Gỡ xong, thư mục lại mở bằng File Explorer, còn dịch vụ, lối tắt, mật khẩu đã lưu và toàn bộ dữ liệu đều được dọn sạch. Nếu có thể bạn sẽ dùng lại, hãy đánh dấu “Giữ lại cài đặt của tôi”.

Nếu bạn cài bằng Scoop, cuối cùng hãy chạy thêm:

```
scoop uninstall arke
```
