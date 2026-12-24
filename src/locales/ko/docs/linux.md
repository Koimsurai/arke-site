# Linux 미리 보기

Arke는 Linux에서도 실행됩니다. X11과 Wayland, x86_64와 ARM64를 모두 지원합니다. 지금은 릴리스 후보(RC)와 함께 나오고, 버전 1.1에서 정식 버전이 될 예정입니다. 탭, 분할 보기, 미리 보기, 검색, 압축 파일, 원격 위치는 Windows에서와 똑같이 작동합니다. [아직 끝나지 않은 부분은 여기에 있습니다](https://github.com/Koimsurai/Arke/issues/65).

## 설치

다음 명령은 root 없이 홈 폴더에 Arke를 설치합니다. 그 뒤로는 Arke가 스스로 업데이트합니다.

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh
```

파일이 손상되었거나 업데이트를 기다리고 싶지 않다면 같은 명령을 다시 실행하세요.

## 패키지 관리자로 설치하기

apt, dnf, zypper, pacman에 맡기고 싶다면 이 명령을 쓰세요. sudo로 Arke의 서명된 저장소를 추가하며, Arke는 시스템의 다른 패키지와 함께 업데이트됩니다.

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --package
```

Nix를 쓴다면 이렇게 하세요.

```
nix profile install github:Koimsurai/arke-packages
```

NixOS에서 설정하는 방법과 저장소를 직접 추가하는 방법은 [arke-packages](https://github.com/Koimsurai/arke-packages)(영어)에 있습니다.

> [!WARNING]
> 저는 아직 Arke를 AUR이나 Flathub에 올리지 않았습니다. 지금 AUR에 있는 `arke`나 `arke-bin`은 제가 올린 것이 아닙니다.

## 배포판

| 배포판 | 버전 |
| --- | --- |
| Ubuntu | 22.04 이상 |
| Linux Mint | 21 이상 |
| Debian | 12 이상 |
| AlmaLinux, Rocky Linux | 9 |
| Fedora, openSUSE Tumbleweed, NixOS | 현재 버전 |
| Arch, CachyOS, EndeavourOS | 현재 버전 |

다른 배포판도 glibc 2.34 이상이면 대개 실행됩니다. 데스크톱 환경은 GNOME, KDE Plasma, COSMIC, Hyprland에서 테스트했습니다.

## 미리 보기에서 동영상이 재생되지 않으면

동영상을 재생하려면 GStreamer가 필요합니다. 없으면 정지 화면만 보입니다. GStreamer와 good, libav 플러그인을 설치하면 재생됩니다.

## 업데이트했는데 아직 이전 버전이면

Arke는 창을 닫아도 백그라운드에서 계속 실행되므로, 아직 이전 버전이 실행 중인 것입니다. 종료한 다음 Arke를 다시 여세요.

```
arke --quit
```

## Arke 제거하기

첫 번째 방법으로 설치했다면 이 명령으로 제거합니다. 설정은 그대로 남습니다.

```
curl -fsSL https://github.com/Koimsurai/Arke/releases/latest/download/install.sh | sh -s -- --uninstall
```

패키지 관리자로 설치했다면 거기서 `arke` 패키지를 제거하세요.

## 문제가 생기면

설정 › 정보 및 업데이트 › ‘문제 보고’에서 [issue](https://github.com/Koimsurai/Arke/issues)를 열어 주세요. 시스템 정보는 자동으로 채워집니다. Arke가 열리지 않는다면 `~/.local/state/arke/arke.log`에 있는 로그를 첨부해 주세요.
