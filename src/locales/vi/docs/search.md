# Cú pháp tìm kiếm

`Ctrl+F` tìm trong thư mục đang mở, `Ctrl+Shift+F` tìm cả trong thư mục con, còn `Ctrl+K` tìm trên cả máy tính. Cả ba dùng chung một cách viết, bạn có thể thử ngay trong ô bên dưới.

## Tìm theo tên

Khi bạn gõ nhiều từ, Arke tìm những tệp có đủ các từ đó, không kể thứ tự.

Chỉ nhớ vài chữ cái cũng tìm được: gõ `rprt` sẽ ra `report`. Những kết quả kiểu này thường nằm trong “Kết quả tương tự” để không lẫn với các kết quả khớp thật, và chỉ hiện ra ngay khi không còn gì khác. Nếu không bao giờ muốn thấy chúng, hãy đặt một dấu nháy đơn ở đầu, như `'report`.

`*` và `?` dùng như trong File Explorer: `*` thay cho bao nhiêu ký tự cũng được, còn `?` thay cho đúng một ký tự. Khi dùng chúng, bạn phải mô tả trọn cả tên. Muốn tìm tệp bắt đầu bằng report thì viết `report*`. Còn `report?` sẽ tìm report với đúng một ký tự nữa ở sau.

## Ghi kích cỡ bằng chữ

Nếu không nhớ con số, hãy dùng một trong các từ này sau `size:`. Ý nghĩa của chúng giống như trong Everything:

| Từ | Kích cỡ tệp |
| --- | --- |
| `empty` | 0 |
| `tiny` | Đến 10 KB |
| `small` | 10 KB đến 100 KB |
| `medium` | 100 KB đến 1 MB |
| `large` | 1 MB đến 16 MB |
| `huge` | 16 MB đến 128 MB |
| `gigantic` | Trên 128 MB |

## Kết quả xếp theo thứ tự nào

Nếu bạn chỉ gõ bộ lọc mà không gõ tên, tệp mới nhất sẽ đứng đầu, vì lúc đó thường là bạn đang tìm thứ gì đó gần đây. Khi [tìm trên cả máy tính](/docs/computer), những tệp bạn hay mở nằm trên cùng.
