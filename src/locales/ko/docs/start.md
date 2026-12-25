# 설치

Arke는 Windows 11과 Windows 10(버전 1809 이상)에서 실행됩니다. 무료이고 계정도 필요 없습니다. Linux용 [미리 보기 버전](/docs/linux)도 있습니다.

## 어떤 파일을 받을까요

| PC | 설치 프로그램 | 휴대용 |
| --- | --- | --- |
| 대부분의 PC | [arke-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-setup.exe) | [arke.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke.exe) |
| Snapdragon 같은 ARM 프로세서를 쓰는 노트북 | [arke-arm64-setup.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64-setup.exe) | [arke-arm64.exe](https://github.com/Koimsurai/Arke/releases/latest/download/arke-arm64.exe) |

보통은 설치 프로그램을 받으면 됩니다. 내 계정에만 설치할 때는 관리자 권한이 필요 없습니다. 잠깐 써 보고 싶거나 USB 메모리에 넣어 다니고 싶다면 휴대용을 받으세요. 어디에 두어도 실행되는 exe 파일 하나입니다. 기능은 둘 다 똑같고, 업데이트도 둘 다 자동으로 됩니다.

## Scoop으로 설치하기

[Scoop](https://scoop.sh)을 쓴다면 이렇게 설치하세요.

```
scoop bucket add arke https://github.com/Koimsurai/scoop-bucket
scoop install arke/arke
```

## Windows에 경고가 나타나면

Arke에는 아직 코드 서명이 없어서 처음 열 때 SmartScreen이 나타날 가능성이 큽니다. ‘추가 정보’를 누른 다음 ‘실행’을 누르세요.

> [!WARNING]
> 그 전에 파일을 이 사이트나 GitHub, Scoop에서 받았는지 꼭 확인하세요. 누군가 [가짜 Arke 사이트를 만들어 트로이 목마가 든 파일을 배포한 적이 있습니다](https://github.com/Koimsurai/Arke/issues/1034). 그 사이트들은 사라졌지만 새로 생길 수도 있습니다. 진짜 Arke는 처음 실행할 때 관리자 권한을 요구하지 않습니다. 권한을 요구하면 거절하세요.

모든 파일의 SHA-256이 [릴리스 페이지](https://github.com/Koimsurai/Arke/releases/latest)에 있으니 직접 확인할 수 있습니다.

## 처음 실행할 때

시작 페이지에서 전에 어떤 파일 관리자를 썼는지 고르면 Arke가 거기에 맞춰 설정됩니다. 한 번 클릭으로 열지 두 번 클릭으로 열지, 폴더를 파일보다 앞에 둘지 같은 것들입니다. 잘못 골라도 괜찮습니다. 나중에 설정에서 모두 바꿀 수 있습니다.

같은 페이지에서 모양도 고르고, 다른 프로그램이 여는 폴더를 Arke에서 열지도 정할 수 있습니다. 일단 파일 탐색기를 그대로 두었다가 나중에 바꿔도 됩니다. 그때는 [기본 파일 탐색기로 설정](/docs/default)을 보세요.
