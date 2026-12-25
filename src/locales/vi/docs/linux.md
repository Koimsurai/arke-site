# Bản thử nghiệm cho Linux

Arke chạy được cả trên Linux, với X11 và Wayland, x86_64 và ARM64. Hiện tại bản Linux ra cùng các bản ứng viên phát hành (RC), dự kiến đến phiên bản 1.1 sẽ thành bản ổn định. Thẻ, dạng xem chia đôi, xem trước, tìm kiếm, tệp nén và vị trí từ xa đều hoạt động như trên Windows. [Những phần chưa xong được ghi ở đây](https://github.com/Koimsurai/Arke/issues/65).

## Cài đặt

Lệnh này cài Arke vào thư mục home của bạn, không cần root, và từ đó Arke tự cập nhật:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

Nếu có tệp bị hỏng, hoặc bạn không muốn chờ cập nhật, hãy chạy lại đúng dòng này.

## Cài bằng trình quản lý gói

Nếu bạn muốn giao cho apt, dnf, zypper hay pacman lo, hãy dùng dòng này. Lệnh sẽ dùng sudo để thêm kho có chữ ký của Arke, sau đó Arke được cập nhật cùng với cả hệ thống:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Với Nix:

```
nix profile install github:Koimsurai/arke-packages
```

Cách thiết lập trên NixOS và cách tự thêm kho bằng tay có trong [arke-packages](https://github.com/Koimsurai/arke-packages) (tiếng Anh).

> [!WARNING]
> Mình chưa đưa Arke lên AUR hay Flathub. Nếu bây giờ bạn thấy `arke` hoặc `arke-bin` trên AUR thì đó không phải của mình.

## Các bản phân phối

| Bản phân phối | Phiên bản |
| --- | --- |
| Ubuntu | 22.04 trở lên |
| Linux Mint | 21 trở lên |
| Debian | 12 trở lên |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | Bản hiện hành |
| Arch, CachyOS, EndeavourOS | Bản hiện hành |

Các bản khác thường cũng chạy được, miễn là có glibc 2.34 trở lên. Mình đã thử trên các môi trường desktop GNOME, KDE Plasma, COSMIC và Hyprland.

## Video không phát trong phần xem trước

Muốn phát video phải có GStreamer. Không có nó, bạn chỉ thấy một hình tĩnh. Cài GStreamer cùng hai plugin good và libav là phát được.

## Cập nhật rồi mà vẫn là bản cũ

Đóng cửa sổ xong, Arke vẫn chạy trong nền, nên thứ bạn đang thấy là bản cũ. Hãy thoát hẳn rồi mở lại Arke:

```
arke --quit
```

## Gỡ Arke

Nếu bạn cài theo cách đầu tiên, lệnh này sẽ gỡ Arke và giữ lại cài đặt của bạn:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

Nếu bạn cài bằng trình quản lý gói, hãy gỡ gói `arke` ở đó.

## Nếu gặp trục trặc

Tạo một [issue](https://github.com/Koimsurai/Arke/issues) từ Cài đặt › Giới thiệu và cập nhật › “Báo cáo sự cố”, thông tin về hệ thống sẽ được điền sẵn. Nếu Arke không mở được, nhớ đính kèm tệp nhật ký ở `~/.local/state/arke/arke.log`.
