# Tải và cài Arke

Arke chạy trên Windows 11 và Windows 10 từ phiên bản 1809 trở lên. Arke miễn phí, không cần tài khoản. Ngoài ra còn có [bản thử nghiệm cho Linux](/docs/linux).

## Nên tải tệp nào

| Máy tính | Bản cài đặt | Bản portable |
| --- | --- | --- |
| Hầu hết các máy | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Laptop dùng chip ARM, như Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

Đa số mọi người nên chọn bản cài đặt. Nếu chỉ cài cho riêng bạn thì không cần quyền quản trị viên. Còn nếu bạn chỉ muốn xem thử, hoặc muốn mang theo trong USB, hãy lấy bản portable: chỉ một tệp exe, để ở đâu cũng chạy được. Hai bản có tính năng giống hệt nhau và đều tự cập nhật.

## Cài bằng Scoop

Nếu bạn dùng [Scoop](https://scoop.sh):

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Nếu Windows hiện cảnh báo

Arke chưa có chữ ký số, nên lần đầu mở, nhiều khả năng SmartScreen sẽ hiện lên. Chọn “Thông tin thêm” (More info), rồi “Vẫn chạy” (Run anyway).

> [!WARNING]
> Trước khi bấm, hãy chắc chắn tệp được tải từ trang này, GitHub hoặc Scoop. Từng có người [dựng trang Arke giả, tệp tải về có kèm trojan](https://github.com/Koimsurai/Arke/issues/1034). Mấy trang đó đã bị gỡ, nhưng có thể sẽ có trang mới. Arke thật không bao giờ đòi quyền quản trị viên trong lần mở đầu tiên. Nếu bản của bạn đòi, hãy chọn Không.

SHA-256 của từng tệp có trên [trang phát hành](https://github.com/Koimsurai/Arke/releases/latest) để bạn tự đối chiếu.

## Lần mở đầu tiên

Trang chào mừng sẽ hỏi trước đây bạn dùng trình quản lý tệp nào, rồi chỉnh Arke theo thói quen đó: bấm một lần hay hai lần để mở, thư mục có xếp trước tệp không, v.v. Chọn nhầm cũng không sao, tất cả đều đổi lại được trong Cài đặt.

Cũng ở trang đó, bạn chọn giao diện và chọn có để thư mục từ chương trình khác mở bằng Arke hay không. Tạm giữ File Explorer cũng được, sau này muốn đổi thì xem [Đặt Arke làm mặc định](/docs/default).
