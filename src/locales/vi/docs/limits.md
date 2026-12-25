# Những thứ Arke sẽ không làm

Mình hay từ chối lắm. Nhiều người thích Arke vì nó đơn giản, nên thứ gì làm nó nặng hơn hay chậm đi thì mình từ chối. Dưới đây là những thứ mình được hỏi nhiều nhất, và lý do mình quyết định như vậy.

## Plugin

Plugin chạy bên trong Arke, nên khi nó sập, trông cứ như Arke sập. Và một khi đã công khai giao diện lập trình, mỗi lần đổi kiến trúc mình lại phải dè chừng để không làm hỏng plugin của người khác. Một mình mình lo không xuể.

Nếu bạn muốn chương trình khác phối hợp với Arke, hiện giờ đã làm được từ bên ngoài: chúng có thể đọc thư mục đang mở và các tệp đang chọn, hoặc tìm trên cả máy tính. Cách làm có trong [hướng dẫn tích hợp](https://github.com/Koimsurai/Arke/blob/main/docs/integration.md) (tiếng Anh).

## Thay cửa sổ Mở và Lưu của chương trình khác

Windows không có cách chính thống nào để làm việc này. Phải đưa một phần của Arke vào mọi chương trình, mà phần mềm diệt virus thấy vậy cũng sinh nghi. Nếu sau này có làm, đó sẽ là một tùy chọn mặc định tắt. Chi tiết nằm trong [bài thảo luận này](https://github.com/Koimsurai/Arke/discussions/1288).

## Chạy với quyền quản trị viên

Trình quản lý tệp thường mở suốt cả ngày, để nó giữ quyền cao nhất từng ấy thời gian thì quá nguy hiểm. Khi có việc cần đến, chẳng hạn sửa gì đó trong Program Files, Arke chỉ xin quyền cho đúng thao tác đó.

## Dùng menu chuột phải của chính Windows

Menu của Windows chờ mọi chương trình trả lời xong mới hiện, nên bạn cài càng nhiều thì nó càng chậm. Đó chính là điều mình muốn tránh.

Trong Arke bạn vẫn tìm được các mục của chương trình khác, ở “Tùy chọn khác”. Giữ `Shift` khi bấm chuột phải để hiện hết ngay, hoặc bật hẳn chế độ này trong Cài đặt › Menu ngữ cảnh. Nếu chỉ dùng vài mục, ghim chúng ra menu chính sẽ tiện hơn.

## Ngoại lệ cho riêng một chương trình

Nếu mình làm ngoại lệ cho một chương trình, mỗi khi chương trình đó thay đổi là Arke hỏng theo. Vì vậy tất cả đều dùng chung một giao diện lập trình.

## Trình duyệt web tích hợp

Riêng nhân trình duyệt đã lớn hơn cả Arke, tốn nhiều bộ nhớ, lại phải vá lỗ hổng bảo mật liên tục.

## Cái gì cũng có tùy chọn

Mỗi công tắc mới là thêm một thứ mà ai cũng phải hiểu. Mình chỉ thêm khi thói quen của mọi người thật sự khác nhau và mình không tìm được cách nào hợp với số đông.

## Pull request, lúc này thì chưa

Mình còn muốn thay đổi nhiều thứ trong kiến trúc và thiết kế, nên hiện chưa nhận. Có lẽ đến khoảng bản 1.0 sẽ khác. Từ giờ đến lúc đó, thứ giúp mình nhiều nhất là một [issue](https://github.com/Koimsurai/Arke/issues) cho biết bạn vướng ở đâu. Với mình, như vậy hữu ích hơn một lời giải làm sẵn.
