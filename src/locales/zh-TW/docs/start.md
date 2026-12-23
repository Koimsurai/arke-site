# 開始使用

Arke 可以在 Windows 11 和 Windows 10（1809 以後的版本）上用。免費，也不用註冊帳號。

## 下載哪一個

一般的電腦下載[安裝版](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe)就好，裝給自己用不需要系統管理員權限。只是想試試看，或是想帶在隨身碟裡，可以改用[免安裝版](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe)，它就是一個 exe，放在哪裡都能開。兩種功能完全一樣，也都會自動更新。

Snapdragon 這類 ARM 處理器的筆電要下載 ARM64 的[安裝版](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe)或[免安裝版](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe)。

習慣用 [Scoop](https://scoop.sh) 的人可以這樣裝：

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Windows 跳出警告怎麼辦

我還沒有買程式碼簽章，所以第一次開的時候 SmartScreen 很可能會跳出來。按「其他資訊」，再按「仍要執行」就能開。

按之前請先確認檔案是從這個網站、GitHub 或 Scoop 下載的。之前有人[架了假的 Arke 網站，下載檔裡夾帶木馬](https://github.com/Koimsurai/Arke/issues/1034)，那幾個已經下架，但之後還是可能有新的。真的 Arke 第一次開啟時不會跟你要系統管理員權限，看到它要就不要按。每一版的 SHA-256 也都附在[發行頁面](https://github.com/Koimsurai/Arke/releases/latest)上，可以自己核對。

## 第一次開啟

歡迎頁會先問你之前用哪一個檔案總管，然後照那邊的習慣幫你設好，像是按一下還是按兩下開啟、資料夾要不要排在檔案前面。選錯也沒關係，這些全部都能在設定裡再改。

## 讓資料夾都用 Arke 開

剛裝好的時候，其他程式開資料夾跳出來的還是檔案總管。想全部換成 Arke，到「設定 › 整合」打開「用 Arke 開啟資料夾」，之後連瀏覽器的「在資料夾中顯示」也會進到 Arke。

Win+E 是它下面的另一個開關，要另外打開。哪天想換回檔案總管，兩個都關掉就會恢復原狀。

## 搜尋整台電腦

這個功能要先建立整台電腦的檔名索引，所以預設沒有開。到「設定 › 搜尋」把「搜尋整台電腦」打開，等它建好，之後按 `Ctrl+K` 就能找。

如果你常常把 Arke 關掉，建議同一頁的「即時更新（背景服務）」也一起開，不然 Arke 沒開的那段時間多了哪些檔案，它不會知道。裝這個服務時 Windows 會問一次系統管理員權限。

搜尋框裡還可以打副檔名、大小、日期這些條件，寫法在[搜尋語法](/docs/search)。

## 更新

Arke 大約每小時會看一次 GitHub 上有沒有新版本，有的話在背景下載好，等你下次重開才換上去。你正在複製東西的時候它不會更新，用手機熱點這種計量付費的網路時也不會下載。

自動更新可以在「設定 › 關於與更新」關掉。想知道每一版改了什麼，可以看[更新紀錄](/changelog)。

## Linux 預覽版

Linux 版已經可以試用，X11、Wayland、x86_64、ARM64 都能跑，只是還有功能沒做完，[目前的進度寫在這裡](https://github.com/Koimsurai/Arke/issues/65)。下面這行會把它裝在你的家目錄，不需要 root：

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```
