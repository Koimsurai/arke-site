# Đặt Arke làm mặc định

Bật “Mở thư mục bằng Arke” trong Cài đặt › Tích hợp. Từ đó, thư mục do chương trình khác mở sẽ hiện trong Arke, kể cả khi bạn chọn “Hiển thị trong thư mục” ở trình duyệt. Hôm nào muốn quay về File Explorer, chỉ cần tắt đi là mọi thứ trở lại như cũ.

## Nhấn Win+E cũng mở Arke

Đây là một công tắc riêng nằm ngay bên dưới, “Win+E và biểu tượng File Explorer cũng mở Arke”, bạn phải tự bật.

Nếu bật rồi mà File Explorer vẫn hiện ra, khả năng cao là do Windows đã thay đổi. Từ cuối năm 2026, trên một số máy, Windows chuyển thẳng Win+E cho File Explorer mà không hỏi nên dùng chương trình nào. Khi đang chạy, Arke vẫn bắt được phím này, nên hãy để bật Cài đặt › Chung › “Tiếp tục chạy sau khi đóng cửa sổ”. Riêng biểu tượng File Explorer trên thanh tác vụ thì Arke chịu. Hãy bỏ ghim nó và ghim Arke thay vào.

## File Explorer nháy lên khi mở thư mục trên màn hình chính

Màn hình chính (desktop) thật ra là một phần của File Explorer. Trên một số máy, nó tự mở thư mục, nên Arke phải đợi cửa sổ hiện ra rồi mới tiếp quản và đóng cửa sổ đó, vì vậy bạn thấy nó thoáng qua. Mở thư mục từ chỗ khác thì không bị. Mình đang theo dõi lỗi này ở [#1862](https://github.com/Koimsurai/Arke/issues/1862).

## Có QTTabBar thì một số thư mục không mở trong Arke

QTTabBar gom các cửa sổ File Explorer mới thành thẻ, nên Arke không thấy cửa sổ mới nào để tiếp quản. Hai tính năng này xung khắc nhau, bạn phải chọn một: tắt tùy chọn mở cửa sổ mới thành thẻ của QTTabBar, hoặc tắt “Mở thư mục bằng Arke”.

## Vì sao cửa sổ Mở và Lưu của chương trình khác không đổi

Các cửa sổ đó chạy bên trong chương trình kia. Muốn thay chúng, phải đưa một phần của Arke vào mọi chương trình trên máy bạn. Lỡ có trục trặc thì thứ hỏng sẽ là trình duyệt hay Word, và bạn sẽ không biết đó là lỗi của Arke. Mình đã bỏ nhiều thời gian tìm hiểu chuyện này. Những gì tìm được và suy nghĩ của mình đến lúc này nằm trong [bài thảo luận này](https://github.com/Koimsurai/Arke/discussions/1288).

## Xóa tệp exe rồi, giờ không mở được thư mục

Nếu “Mở thư mục bằng Arke” còn bật lúc bạn xóa tệp, Windows sẽ cứ đi tìm một Arke không còn ở đó. Hãy tải lại (bản portable là đủ) rồi chạy lệnh này trong terminal:

```
arke --restore-explorer
```

Thư mục sẽ lại mở bằng File Explorer, sau đó bạn có thể xóa bản Arke vừa tải.
