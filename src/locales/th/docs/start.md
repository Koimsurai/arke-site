# ติดตั้ง

Arke ใช้ได้บน Windows 11 และ Windows 10 เวอร์ชัน 1809 ขึ้นไป ใช้ฟรีและไม่ต้องมีบัญชี ถ้าใช้ Linux ก็มี[รุ่นพรีวิวสำหรับ Linux](/docs/linux) ให้ลองเช่นกัน

## ควรดาวน์โหลดไฟล์ไหน

| พีซี | ตัวติดตั้ง | แบบพกพา |
| --- | --- | --- |
| พีซีส่วนใหญ่ | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| โน้ตบุ๊กที่ใช้ชิป ARM เช่น Snapdragon | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

คนส่วนใหญ่ใช้ตัวติดตั้งได้เลย ถ้าติดตั้งไว้ใช้คนเดียวก็ไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ ถ้าแค่อยากลองดูก่อน หรืออยากพกไปในแฟลชไดรฟ์ ให้เลือกแบบพกพา ซึ่งเป็น exe ไฟล์เดียว วางไว้ที่ไหนก็เปิดได้ ทั้งสองแบบทำได้เหมือนกันทุกอย่าง และอัปเดตตัวเองทั้งคู่

## ติดตั้งด้วย Scoop

ถ้าใช้ [Scoop](https://scoop.sh) อยู่แล้ว:

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## ถ้า Windows ขึ้นคำเตือน

Arke ยังไม่มีลายเซ็นดิจิทัล ตอนเปิดครั้งแรกจึงน่าจะเจอหน้าต่าง SmartScreen ให้กด “ข้อมูลเพิ่มเติม” แล้วกด “เรียกใช้ต่อไป”

> [!WARNING]
> ก่อนกด ดูให้แน่ใจว่าไฟล์มาจากเว็บนี้ จาก GitHub หรือจาก Scoop เพราะเคยมีคน[ทำเว็บ Arke ปลอมที่แถมโทรจันมากับไฟล์ดาวน์โหลด](https://github.com/Koimsurai/Arke/issues/1034) เว็บพวกนั้นปิดไปแล้ว แต่อาจมีเว็บใหม่โผล่มาอีก Arke ตัวจริงไม่เคยขอสิทธิ์ผู้ดูแลระบบตอนเปิดครั้งแรก ถ้าไฟล์ที่ได้มาขอ ให้ปฏิเสธไป

ค่า SHA-256 ของทุกไฟล์อยู่ใน[หน้าดาวน์โหลดบน GitHub](https://github.com/Koimsurai/Arke/releases/latest) เอาไปตรวจสอบเองได้

## เปิดครั้งแรก

หน้าต้อนรับจะถามว่าก่อนหน้านี้ใช้ตัวจัดการไฟล์ตัวไหน แล้วตั้งค่า Arke ให้เหมือนกัน เช่น เปิดไฟล์ด้วยคลิกเดียวหรือดับเบิลคลิก ให้โฟลเดอร์อยู่ก่อนไฟล์หรือไม่ เลือกผิดก็ไม่เป็นไร ทุกอย่างเปลี่ยนทีหลังได้ในการตั้งค่า

ในหน้าเดียวกันยังเลือกรูปลักษณ์ได้ และเลือกได้ว่าจะให้โฟลเดอร์จากโปรแกรมอื่นมาเปิดใน Arke หรือไม่ จะใช้ File Explorer ไปก่อนก็ได้ ถ้าอยากเปลี่ยนทีหลัง ดูที่[ตั้ง Arke เป็นตัวจัดการไฟล์หลัก](/docs/default)
