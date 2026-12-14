# 부임남TV 홈페이지

모바일 우선 홈페이지입니다. 유튜브 구독자 수·영상 수·최고 조회수·많이 본 영상·최신 영상이 **매일 오전 6시경 자동으로 갱신**됩니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 홈페이지 본문 (문구·링크 수정은 여기서) |
| `app.js` | `data.json`을 읽어 숫자와 영상 목록을 채움 |
| `data.json` | 자동 갱신되는 유튜브 데이터 (직접 고치지 않음) |
| `scripts/update-data.mjs` | 유튜브 API에서 데이터를 가져오는 스크립트 |
| `.github/workflows/update-data.yml` | 매일 스크립트를 실행하는 자동 작업 |
| `assets/` | 로고·사진 |

## 처음 한 번만 하는 설정

1. **GitHub 가입**: github.com에서 계정을 만듭니다.
2. **저장소 만들기**: 오른쪽 위 `+` → `New repository` → 이름 `buimnam-home`, **Public** 선택 → `Create repository`.
3. **파일 올리기**: `uploading an existing file` 링크를 눌러 이 폴더 안의 파일과 폴더를 모두 끌어다 놓고 `Commit changes`.
   - `.github` 폴더가 안 올라갔다면(맥에서는 숨김 폴더라 보이지 않을 수 있음): `Add file` → `Create new file` → 이름 칸에 `.github/workflows/update-data.yml` 입력 → 파일 내용을 붙여넣고 저장.
4. **API 키 등록**: `Settings` → `Secrets and variables` → `Actions` → `New repository secret`
   - Name: `YT_API_KEY`
   - Secret: 구글 클라우드에서 발급받은 키(AIza…)
5. **홈페이지 공개**: `Settings` → `Pages` → Branch를 `main` / `/(root)`로 선택 → `Save`.
   몇 분 뒤 `https://<GitHub아이디>.github.io/buimnam-home/` 주소로 열립니다.
6. **첫 갱신 실행**: `Actions` 탭 → `유튜브 정보 자동 갱신` → `Run workflow`.
   초록색 체크가 뜨면 성공입니다. 이후에는 매일 자동으로 실행됩니다.

## 공개 전에 채울 링크 (index.html)

`index.html`에서 아래 글자를 찾아 실제 주소로 바꿉니다.

- `[클래스101 강의 링크]`
- `[오픈톡방 링크]`
- `[The 집사 상담 링크]`
- `mailto:[이메일 주소]` → 예: `mailto:buimnam@example.com`

## 직접 고쳐야 하는 부분

- 구독자 후기, 운영자 소개, 광고·협업 지표(핵심 시청 연령, 롱폼 평균 조회수)는 `index.html`에서 문구를 직접 수정합니다.
- 상단 숫자와 영상 목록은 자동이므로 손대지 않아도 됩니다. 첫 갱신 전에는 화면에 적힌 기본값이 보입니다.

## 문제가 생기면

- `Actions` 탭에서 빨간 X가 보이면 눌러서 오류 메시지를 확인합니다.
  - `API key not valid` → 4번의 `YT_API_KEY` 값을 다시 확인
  - `채널을 찾지 못했습니다` → `Settings` → `Secrets and variables` → `Actions` → `Variables` 탭에 `CHANNEL_ID`(UC로 시작)를 추가
- 키를 바꾸고 싶으면 구글 클라우드에서 새 키를 만들고 4번의 Secret 값만 교체하면 됩니다.

## 개인 도메인 연결 (선택)

도메인(예: buimnam.kr)을 구입한 뒤 `Settings` → `Pages` → `Custom domain`에 입력하고, 도메인 업체 설정에서 GitHub Pages 안내대로 DNS를 연결합니다.
