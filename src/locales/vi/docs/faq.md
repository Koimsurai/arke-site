# Câu hỏi thường gặp

Đây là những câu mình hay được hỏi nhất trên GitHub. Nếu không thấy câu của bạn, hãy hỏi trong [Discussions](https://github.com/Koimsurai/Arke/discussions). Nếu có gì đó bị hỏng, nhanh nhất là vào Cài đặt › Giới thiệu và cập nhật › “Báo cáo sự cố”: Arke điền sẵn phiên bản và nhật ký, che tên tài khoản, tên máy và tên tệp, và bạn xem được toàn bộ nội dung trước khi gửi.

## Arke có mất tiền không?

Không. Không có bản trả phí, ai cũng dùng được mọi tính năng, không quảng cáo, không cần tài khoản. Nếu bạn muốn ủng hộ thì [xem ở đây](/docs/project#Ủng-hộ-Arke).

## Dùng ở công ty được không?

Được. Bạn không phải trả tiền, cũng không cần hỏi mình. AGPL chỉ áp dụng khi bạn sửa Arke rồi phân phối lại, hoặc chạy bản đã sửa thành một dịch vụ mạng. Chỉ khi đó bạn mới phải công khai mã nguồn của bạn. Nếu chỉ dùng thôi thì không có ràng buộc nào cả.

## Arke có làm loạn máy tính không?

Những tính năng bạn chưa bật không hề đụng đến Windows. Mỗi tính năng thay đổi những gì, mình liệt kê trong [Arke thay đổi gì trên máy bạn](/docs/system). Khi không muốn dùng Arke nữa, bạn có thể [gỡ sạch](/docs/update#Gỡ-Arke).

## Vì sao Windows hay phần mềm diệt virus cảnh báo?

Arke chưa có chữ ký số, nên với SmartScreen và phần mềm diệt virus, tệp của mỗi phiên bản mới đều là tệp chưa từng thấy. [Trang phát hành](https://github.com/Koimsurai/Arke/releases/latest) có SHA-256 và kết quả quét VirusTotal của từng tệp.

Nếu muốn chắc chắn, bạn có thể dùng GitHub CLI để kiểm tra xem một tệp có đúng là do repo của mình tạo ra hay không:

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## Làm sao biết tệp tải về là Arke thật?

Bản Windows mình chỉ phát hành trên GitHub và Scoop, có thêm mirror trên SourceForge. Bản Linux có trên GitHub và trong các kho của [arke-packages](https://github.com/Koimsurai/arke-packages). Những chỗ khác đều không phải của mình. Chẳng hạn `arke-explorer.com` và `github.com/arke-file-explorer` đã bị phát hiện [phát tán trojan](https://github.com/Koimsurai/Arke/issues/1034).

## Win+E mở thư mục người dùng chứ không hiện các ổ đĩa

Vào Cài đặt › Thẻ và cửa sổ › “Cửa sổ mới mở tại” và chọn Trang chủ. Ổ đĩa và mục yêu thích của bạn nằm ở đó.

## Một số mục trong menu chuột phải hiện ra rất lâu

Những mục đó do chương trình khác thêm vào, và Arke phải chờ chúng trả lời. TortoiseSVN hay ổ đĩa đám mây có thể mất vài giây. Arke hiện ngay các mục đã thấy lần trước, nên bạn bấm được luôn mà không cần chờ. Nếu có mục nào lần nào cũng quá thời gian chờ, hãy báo cho mình.

## Có thể hiện kết quả tìm kiếm dạng biểu tượng không?

Chưa được. Kết quả từ thư mục con và từ cả máy tính chỉ có dạng xem chi tiết. Biểu tượng và Ảnh được theo dõi ở [#1211](https://github.com/Koimsurai/Arke/issues/1211).

## Không sao chép được tệp vào điện thoại

Cắm điện thoại Android vào xong, hãy mở khóa màn hình, rồi chọn “Truyền tệp” trong thông báo USB. iPhone và hầu hết máy ảnh chỉ cho máy tính đọc tệp, không cho ghi vào. Trong File Explorer cũng vậy.

## Arke không mở được

Nhớ đính kèm tệp nhật ký vào issue. Không có nó, mình khó mà tìm ra nguyên nhân. Trên Windows, tệp nằm ở `%LOCALAPPDATA%\Arke\arke.log`, trên Linux là `~/.local/state/arke/arke.log`.

## Sẽ có bản cho Linux hay Mac chứ?

Đã có [bản thử nghiệm cho Linux](/docs/linux).

Bản cho Mac thì mình chắc chắn sẽ làm, và lần thử đầu cho thấy Arke chạy được trên đó. Chỉ là mình chưa có máy Mac để kiểm thử, nên chưa nói được khi nào. Có tin gì mới mình sẽ đăng ở [#1314](https://github.com/Koimsurai/Arke/discussions/1314).
