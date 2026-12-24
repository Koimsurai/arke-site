# 常見問題

這些是大家在 GitHub 上最常問我的。這裡沒有的可以到[討論區](https://github.com/Koimsurai/Arke/discussions)問；如果是壞掉了，從「設定 › 關於與更新 › 回報問題」開 issue 最快，它會先把版本和記錄填好，帳號、電腦和檔案的名字都會先遮掉，送出之前你都看得到內容。

## Arke 要付錢嗎

不用。沒有付費版，所有功能每個人都能用，也沒有廣告，不用註冊帳號。想支持的話，[這裡有寫](/docs/project#支持-Arke)。

## 公司可以用嗎

可以，不用付錢也不用問我。AGPL 管的是修改之後再散布，或是改完拿去架成網路服務，這兩種情況才需要公開你的原始碼。單純拿來用沒有任何限制。

## 會不會亂改我的電腦

你沒打開的功能不會去動 Windows。每個功能會改到哪裡，我都列在[會改動電腦的哪些地方](/docs/system)。不想用了，也可以[全部移除乾淨](/docs/update#移除-Arke)。

## 為什麼 Windows 或防毒軟體會跳警告

Arke 還沒有程式碼簽章，每次出新版，對 SmartScreen 和防毒軟體來說都是沒看過的檔案。[發行頁面](https://github.com/Koimsurai/Arke/releases/latest)上有每個檔案的 SHA-256 和 VirusTotal 的掃描結果。

還是不放心的話，可以用 GitHub CLI 查這個檔案是不是真的由我的 repo 自動建置出來的：

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## 怎麼知道下載到的是真的 Arke

Windows 版我只放在 GitHub 和 Scoop，SourceForge 上有鏡像。Linux 版除了 GitHub，還有 [arke-packages](https://github.com/Koimsurai/arke-packages) 的套件庫。其他地方的都不是我放的，像 `arke-explorer.com` 和 `github.com/arke-file-explorer` 就被發現[檔案裡有木馬](https://github.com/Koimsurai/Arke/issues/1034)。

## 按 Win+E 打開的是使用者資料夾，沒看到磁碟機

到「設定 › 分頁與視窗 › 新視窗開啟位置」改成「首頁」，磁碟機和最愛都在那裡。

## 右鍵選單裡有些項目要等很久

那些是其他程式加進來的，要等它們自己回應，TortoiseSVN 或雲端硬碟有時候會花上好幾秒。Arke 會先把上次看到的項目列出來，不用等它就可以按。如果某一個每次都逾時，麻煩回報給我。

## 搜尋結果可以用圖示顯示嗎

目前還不行。子資料夾和整台電腦的搜尋結果只能用詳細資料檢視，圖示和相片檢視記在 [#1211](https://github.com/Koimsurai/Arke/issues/1211)。

## 檔案複製不進手機

Android 手機接上電腦之後要先解鎖，再到 USB 的通知裡選「檔案傳輸」。iPhone 和大部分的相機本來就只讓電腦讀，不能寫進去，用檔案總管也一樣。

## Arke 打不開

請把記錄檔附在 issue 裡，沒有它我很難查。Windows 的在 `%LOCALAPPDATA%\Arke\arke.log`，Linux 的在 `~/.local/state/arke/arke.log`。

## 會有 Linux 或 Mac 版嗎

Linux 已經有[預覽版](/docs/linux)可以用了。

Mac 版我一定會做，初步試過確定跑得起來，只是還沒有自己的 Mac 可以測，所以沒辦法給時間。進度會更新在 [#1314](https://github.com/Koimsurai/Arke/discussions/1314)。
