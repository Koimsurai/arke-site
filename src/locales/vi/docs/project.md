# Tên gọi, ủng hộ và lời cảm ơn

Arke là một dự án mã nguồn mở do một mình mình làm. Arke viết bằng Rust, toàn bộ mã nguồn nằm trên [GitHub](https://github.com/Koimsurai/Arke), theo giấy phép AGPL-3.0.

## Vì sao lại tên là Arke

Arke (đọc là AR-kee) là một nhân vật trong thần thoại Hy Lạp. Iris, chị em song sinh với cô, là nữ thần cầu vồng và sứ giả của các vị thần. Ban đầu mình định đặt tên là Iris: nhanh, đẹp, và lúc nào cũng mang thứ này thứ kia từ nơi này đến nơi khác. Nhưng Iris thì ai cũng biết rồi.

Arke cũng từng có đôi cánh lấp lánh, cho đến khi cô theo phe các Titan và bị Zeus lấy mất. Có người nói cô chính là chiếc cầu vồng thứ hai, mờ hơn, bên cạnh cầu vồng của Iris. Lần tới gặp cầu vồng đôi, bạn thử tìm cô xem.

Mình đặt tên này cũng là để tri ân trình duyệt Arc.

## Ủng hộ Arke

Cách dễ nhất là tặng một sao trên [GitHub](https://github.com/Koimsurai/Arke), để nhiều người biết đến Arke hơn. Bỏ chút thời gian báo lỗi cũng giúp mình rất nhiều.

Nếu bạn muốn góp tiền thì có [Ko-fi](https://ko-fi.com/koimsurai), hoặc [Afdian](https://afdian.com/a/koimsurai) nếu dùng WeChat Pay và Alipay. Số tiền đó chỉ dành cho các công cụ AI mình dùng để phát triển và máy tính để kiểm thử. Góp tiền không mở khóa thêm gì, và không góp cũng hoàn toàn không sao.

## Báo lỗi và góp ý

Nếu có gì bị hỏng hoặc bạn cần thêm tính năng, hãy mở một [issue](https://github.com/Koimsurai/Arke/issues). Nếu đã có người nêu rồi thì chỉ cần bấm 👍 ở đó: [các tính năng được yêu cầu nhiều nhất](https://github.com/Koimsurai/Arke/issues/1716) được đếm theo cách này.

Với lỗi bảo mật, xin đừng đăng công khai mà hãy báo riêng cho mình ở [trang Security](https://github.com/Koimsurai/Arke/security) trên GitHub.

Các bản dịch được làm bằng AI rồi kiểm tra lại. Nếu có chỗ nào đọc không tự nhiên, hãy báo cho mình qua [biểu mẫu dịch thuật](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml).

Hiện mình chưa nhận pull request. Mình dự định mở vào khoảng bản 1.0, lý do có trong [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.md) (tiếng Anh).

## Arke dựa trên những gì

- Giao diện xây dựng trên [GPUI](https://github.com/zed-industries/gpui) từ trình soạn thảo Zed.
- Cú pháp tìm kiếm theo [Everything](https://www.voidtools.com/).
- Vẻ ngoài chịu ảnh hưởng nhiều từ [Files](https://files.community/).
- Thẻ ở thanh bên là học từ trình duyệt Arc.
- Cảm ơn cả cộng đồng [LINUX DO](https://linux.do).

## Ai đã viết về Arke

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), ứng dụng được chọn của tập này (tiếng Anh)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement) (tiếng Anh)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/) (tiếng Anh)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/) (tiếng Anh)
- [Tuần san của Ruan Yifeng, số 420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html) (tiếng Trung)
- [Mado no Mori](https://forest.watch.impress.co.jp/docs/review/2163895.html) (tiếng Nhật)
- [WinFuture](https://winfuture.de/news,163197.html) (tiếng Đức)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/) (tiếng Pháp)

## Tự build Arke

Bạn cần Windows 10 hoặc 11, bộ công cụ build MSVC và rustup. Lấy mã nguồn về rồi chạy lệnh này trong thư mục đó để khởi động Arke:

```
cargo arke
```

Cách tổ chức mã nguồn có trong [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md) (tiếng Anh).
