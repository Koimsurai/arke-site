# 자주 묻는 질문

GitHub에서 가장 많이 받는 질문들입니다. 찾는 질문이 없으면 [토론](https://github.com/Koimsurai/Arke/discussions)에서 물어보세요. 무언가 고장 났다면 설정 › 정보 및 업데이트 › ‘문제 보고’가 가장 빠릅니다. 버전과 로그를 대신 채워 주고 계정, PC, 파일의 이름은 가려 주며, 보내기 전에 내용을 모두 볼 수 있습니다.

## Arke는 유료인가요?

아니요. 유료 버전이 없고 모든 기능을 누구나 쓸 수 있습니다. 광고도 계정도 없습니다. 후원하고 싶다면 [방법은 여기에 있습니다](/docs/project#Arke-후원하기).

## 회사에서 써도 되나요?

네. 돈을 내거나 저에게 물어볼 필요가 없습니다. AGPL이 다루는 것은 Arke를 수정해서 배포하거나, 수정한 버전을 네트워크 서비스로 운영하는 경우입니다. 그럴 때만 소스 코드를 공개해야 합니다. 그냥 쓰는 데에는 아무 제한이 없습니다.

## PC 설정을 마음대로 바꾸지는 않나요?

켜지 않은 기능 때문에 Windows를 건드리는 일은 없습니다. 기능마다 무엇을 바꾸는지는 [Arke가 PC에서 바꾸는 것](/docs/system)에 적어 두었습니다. 더 이상 쓰고 싶지 않으면 [모두 제거](/docs/update#Arke-제거하기)할 수 있습니다.

## Windows나 바이러스 백신이 왜 경고하나요?

Arke에는 아직 코드 서명이 없습니다. 그래서 새 버전이 나올 때마다 SmartScreen과 바이러스 백신은 처음 보는 파일로 여깁니다. [릴리스 페이지](https://github.com/Koimsurai/Arke/releases/latest)에 모든 파일의 SHA-256과 VirusTotal 검사 결과가 있습니다.

확실히 해 두고 싶다면 GitHub CLI로 파일이 정말 제 저장소에서 빌드된 것인지 확인할 수 있습니다.

```
gh attestation verify arke-setup.exe -R Koimsurai/Arke
```

## 받은 파일이 진짜 Arke인지 어떻게 알 수 있나요?

Windows 버전은 GitHub와 Scoop에만 올리고, SourceForge에 미러가 있습니다. Linux 버전은 GitHub와 [arke-packages](https://github.com/Koimsurai/arke-packages)의 저장소에 있습니다. 그 밖의 곳에 있는 것은 제가 올린 것이 아닙니다. 예를 들어 `arke-explorer.com`과 `github.com/arke-file-explorer`는 [트로이 목마를 배포하다가](https://github.com/Koimsurai/Arke/issues/1034) 적발되었습니다.

## Win+E를 누르면 드라이브가 아니라 사용자 폴더가 열려요

설정 › 탭 및 창 › ‘새 창에서 열 위치’를 홈으로 바꾸세요. 드라이브와 즐겨찾기가 거기에 있습니다.

## 바로 가기 메뉴의 일부 항목이 너무 늦게 나와요

그 항목은 다른 프로그램이 추가한 것이고, Arke는 그 프로그램이 응답하기를 기다려야 합니다. TortoiseSVN이나 클라우드 드라이브는 몇 초씩 걸리기도 합니다. Arke는 지난번에 본 항목을 바로 보여 주므로 기다리지 않고 클릭할 수 있습니다. 매번 시간이 초과되는 항목이 있으면 알려 주세요.

## 검색 결과를 아이콘으로 볼 수 있나요?

아직은 안 됩니다. 하위 폴더와 PC 전체의 검색 결과는 자세히 보기로만 볼 수 있습니다. 아이콘 보기와 사진 보기는 [#1211](https://github.com/Koimsurai/Arke/issues/1211)에 정리하고 있습니다.

## 휴대폰으로 파일이 복사되지 않아요

Android 휴대폰은 PC에 연결한 뒤 잠금을 풀고, USB 알림에서 ‘파일 전송’을 선택하세요. iPhone과 대부분의 카메라는 PC에서 파일을 읽을 수만 있고 쓸 수는 없습니다. 파일 탐색기에서도 마찬가지입니다.

## Arke가 열리지 않아요

issue에 로그를 첨부해 주세요. 로그가 없으면 원인을 찾기가 어렵습니다. Windows에서는 `%LOCALAPPDATA%\Arke\arke.log`, Linux에서는 `~/.local/state/arke/arke.log`에 있습니다.

## Linux나 Mac 버전도 나오나요?

Linux는 이미 [미리 보기 버전](/docs/linux)이 있습니다.

Mac 버전은 꼭 만들 생각이고, 처음 시험해 봤을 때 Arke가 실행되는 것도 확인했습니다. 다만 아직 테스트할 Mac이 없어서 언제가 될지는 말씀드릴 수 없습니다. 새 소식은 [#1314](https://github.com/Koimsurai/Arke/discussions/1314)에 올리겠습니다.
