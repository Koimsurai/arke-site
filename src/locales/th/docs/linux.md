# รุ่นพรีวิวสำหรับ Linux

Arke ใช้บน Linux ได้ด้วย ทั้ง X11 และ Wayland ทั้ง x86_64 และ ARM64 ตอนนี้ออกมาพร้อมกับรุ่น RC และน่าจะเป็นรุ่นเสถียรในเวอร์ชัน 1.1 แท็บ มุมมองแยก การแสดงตัวอย่าง การค้นหา ไฟล์บีบอัด และตำแหน่งระยะไกลใช้ได้เหมือนบน Windows [ส่วนที่ยังทำไม่เสร็จดูได้ที่นี่](https://github.com/Koimsurai/Arke/issues/65)

## ติดตั้ง

คำสั่งนี้จะติดตั้งไว้ในโฮมไดเรกทอรีโดยไม่ต้องใช้ root จากนั้น Arke จะอัปเดตตัวเอง:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

ถ้าไฟล์เสีย หรือไม่อยากรออัปเดต ให้รันบรรทัดเดิมอีกครั้ง

## ติดตั้งด้วยตัวจัดการแพ็กเกจ

ถ้าอยากให้ apt, dnf, zypper หรือ pacman ดูแลให้ ใช้บรรทัดนี้แทน คำสั่งจะใช้ sudo เพิ่มที่เก็บแพ็กเกจของ Arke ที่ลงนามไว้แล้ว จากนั้น Arke จะอัปเดตไปพร้อมกับทั้งระบบ:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

ถ้าใช้ Nix:

```
nix profile install github:Koimsurai/arke-packages
```

วิธีตั้งค่าบน NixOS และวิธีเพิ่มที่เก็บแพ็กเกจเองอยู่ใน [arke-packages](https://github.com/Koimsurai/arke-packages) (ภาษาอังกฤษ)

> [!WARNING]
> ตอนนี้ Arke ยังไม่ได้ขึ้น AUR หรือ Flathub ถ้าเจอ `arke` หรือ `arke-bin` บน AUR นั่นไม่ใช่ของผู้พัฒนา

## ดิสโทรที่ใช้ได้

| ดิสโทร | เวอร์ชัน |
| --- | --- |
| Ubuntu | 22.04 ขึ้นไป |
| Linux Mint | 21 ขึ้นไป |
| Debian | 12 ขึ้นไป |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | รุ่นปัจจุบัน |
| Arch, CachyOS, EndeavourOS | รุ่นปัจจุบัน |

ดิสโทรอื่นก็มักจะใช้ได้ ขอแค่มี glibc 2.34 ขึ้นไป ส่วนเดสก์ท็อปที่ทดสอบแล้วมี GNOME, KDE Plasma, COSMIC และ Hyprland

## วิดีโอไม่เล่นตอนแสดงตัวอย่าง

การเล่นวิดีโอต้องใช้ GStreamer ถ้าไม่มีจะเห็นแค่ภาพนิ่ง ให้ติดตั้ง GStreamer พร้อมปลั๊กอิน good และ libav แล้วจะเล่นได้

## อัปเดตแล้วแต่ยังเป็นเวอร์ชันเก่า

ปิดหน้าต่างแล้ว Arke ยังทำงานอยู่เบื้องหลัง ที่เห็นจึงเป็นตัวเก่า ให้สั่งออกก่อนแล้วเปิด Arke ใหม่:

```
arke --quit
```

## ถอด Arke ออก

ถ้าติดตั้งด้วยวิธีแรก คำสั่งนี้จะถอด Arke ออกและเก็บการตั้งค่าไว้ให้:

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

ถ้าติดตั้งผ่านตัวจัดการแพ็กเกจ ก็ให้ตัวจัดการแพ็กเกจนั้นถอดแพ็กเกจ `arke` ออก

## ถ้ามีปัญหา

เปิด [issue](https://github.com/Koimsurai/Arke/issues) จากการตั้งค่า › เกี่ยวกับและการอัปเดต › “รายงานปัญหาและเสนอไอเดีย” ข้อมูลระบบจะกรอกมาให้เอง ถ้าเปิด Arke ไม่ได้ ช่วยแนบไฟล์บันทึก `~/.local/state/arke/arke.log` มาด้วย
