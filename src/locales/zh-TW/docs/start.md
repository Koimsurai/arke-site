# 安裝

Arke 可以在 Windows 11 和 Windows 10（1809 以後的版本）上用。免費，也不用註冊帳號。用 Linux 的話，另外有[預覽版](/docs/linux)。

## 下載哪一個

| 電腦 | 安裝版 | 免安裝版 |
| --- | --- | --- |
| 一般的電腦 | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Snapdragon 這類 ARM 處理器的筆電 | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

通常下載安裝版就好，裝給自己用不需要系統管理員權限。只是想試試看，或是想帶在隨身碟裡，可以改用免安裝版，它就是一個 exe，放在哪裡都能開。兩種功能完全一樣，也都會自動更新。

## 用 Scoop 安裝

習慣用 [Scoop](https://scoop.sh) 的人可以這樣裝：

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Windows 跳出警告怎麼辦

Arke 還沒有程式碼簽章，所以第一次開的時候 SmartScreen 很可能會跳出來。按「其他資訊」，再按「仍要執行」就能開。

> [!WARNING]
> 按之前請先確認檔案是從這個網站、GitHub 或 Scoop 下載的。之前有人[架了假的 Arke 網站，下載檔裡夾帶木馬](https://github.com/Koimsurai/Arke/issues/1034)，那幾個已經下架，但之後還是可能有新的。真的 Arke 第一次開啟時不會跟你要系統管理員權限，看到它要就不要按。

每一版的 SHA-256 都附在[發行頁面](https://github.com/Koimsurai/Arke/releases/latest)上，可以自己核對。

## 第一次開啟

歡迎頁會先問你之前用哪一個檔案總管，然後照那邊的習慣幫你設好，像是按一下還是按兩下開啟、資料夾要不要排在檔案前面。選錯也沒關係，這些全部都能在設定裡再改。

同一頁還可以選外觀，還有其他程式開資料夾時要不要用 Arke 開。想先留著檔案總管也行，之後要換再看[設成預設的檔案總管](/docs/default)。
