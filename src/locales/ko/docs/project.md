# 이름의 유래, 후원, 감사의 말

Arke는 제가 혼자 만드는 오픈 소스 프로젝트입니다. Rust로 작성했고, 모든 소스 코드가 [GitHub](https://github.com/Koimsurai/Arke)에 있으며, 라이선스는 AGPL-3.0입니다.

## 왜 Arke인가요

아르케(Arke)는 그리스 신화에 나옵니다. 쌍둥이 자매인 이리스(Iris)는 무지개의 여신이자 신들의 전령입니다. 처음에는 Iris라고 부르려고 했습니다. 빠르고 아름다우며, 늘 무언가를 이곳에서 저곳으로 나르니까요. 하지만 이리스는 이미 모두가 압니다.

아르케에게도 무지갯빛 날개가 있었지만, 티탄의 편에 서면서 제우스에게 빼앗겼습니다. 이리스의 무지개 옆에 희미하게 보이는 두 번째 무지개가 아르케라는 이야기도 있습니다. 다음에 쌍무지개를 보면 찾아보세요.

이 이름은 Arc 브라우저에 대한 오마주이기도 합니다.

## Arke 후원하기

가장 쉬운 방법은 [GitHub](https://github.com/Koimsurai/Arke)에서 스타를 주는 것입니다. 더 많은 사람이 Arke를 찾는 데 도움이 됩니다. 시간을 내어 문제를 보고해 주시는 것도 큰 도움이 됩니다.

돈으로 후원하고 싶다면 [Ko-fi](https://ko-fi.com/koimsurai)가 있고, WeChat Pay와 Alipay는 [Afdian](https://afdian.com/a/koimsurai)에서 쓸 수 있습니다. 받은 돈은 개발에 쓰는 AI 도구와 테스트용 PC에만 씁니다. 후원해도 추가되는 기능은 없고, 후원하지 않아도 전혀 괜찮습니다.

## 문제 보고와 제안

무언가 고장 났거나 필요한 기능이 있으면 [이슈](https://github.com/Koimsurai/Arke/issues)를 열어 주세요. 이미 같은 이슈가 있다면 거기에 👍만 눌러도 충분합니다. [가장 많이 요청된 기능](https://github.com/Koimsurai/Arke/issues/1716)은 그 수로 집계합니다.

보안 문제는 공개된 곳에 올리지 말고 GitHub의 [Security 페이지](https://github.com/Koimsurai/Arke/security)에서 비공개로 알려 주세요.

번역은 AI로 옮긴 뒤 확인한 것입니다. 어색한 곳이 있으면 [번역 양식](https://github.com/Koimsurai/Arke/issues/new?template=translation.yml)으로 알려 주세요.

풀 리퀘스트는 아직 받지 않습니다. 1.0 무렵에 받을 계획이고, 이유는 [CONTRIBUTING.md](https://github.com/Koimsurai/Arke/blob/main/CONTRIBUTING.ko.md)에 적어 두었습니다.

## 바탕이 된 것들

- 인터페이스는 Zed 편집기의 [GPUI](https://github.com/zed-industries/gpui) 위에 만들었습니다.
- 검색 구문은 [Everything](https://www.voidtools.com/)을 따랐습니다.
- 모양은 [Files](https://files.community/)에서 많이 배웠습니다.
- 사이드바의 탭은 Arc 브라우저에서 가져왔습니다.
- [LINUX DO](https://linux.do) 커뮤니티에도 감사드립니다.

## Arke를 소개한 곳

- [Windows Weekly 1013](https://twit.tv/shows/windows-weekly/episodes/1013), 그 회의 추천 앱으로 선정(영어)
- [Thurrott](https://www.thurrott.com/windows/windows-11/344630/tip-get-this-free-rust-based-file-explorer-replacement)(영어)
- [Neowin](https://www.neowin.net/news/all-new-windows-11-file-explorer-shows-insane-speed-feats-vs-official-microsoft-app/)(영어)
- [Wccftech](https://wccftech.com/this-free-rust-based-windows-11-file-explorer-alternative-sends-20000-files-to-the-recycle-bin-in-just-0-2-seconds-over-200x-faster-than-microsofts-own/)(영어)
- [阮一峰의 기술 주간지 #420](https://www.ruanyifeng.com/blog/2026/11/weekly-issue-420.html)(중국어)
- [窓の杜](https://forest.watch.impress.co.jp/docs/review/2163895.html)(일본어)
- [WinFuture](https://winfuture.de/news,163197.html)(독일어)
- [IT-Connect](https://www.it-connect.fr/arke-alternative-explorateur-fichiers-windows/)(프랑스어)

## 직접 빌드하기

Windows 10 또는 11, MSVC 빌드 도구, rustup이 필요합니다. 소스 코드를 받아 그 폴더에서 이 명령을 실행하면 Arke가 시작됩니다.

```
cargo arke
```

코드 구성은 [architecture.md](https://github.com/Koimsurai/Arke/blob/main/docs/architecture.md)(영어)에 있습니다.
