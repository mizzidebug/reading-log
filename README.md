# 독서등 — 나만의 독서 기록 (웹앱 · PWA)

폰 브라우저에서 쓰는 독서 기록 앱이에요. 서버나 회원가입 없이, 기록은 **폰 안(브라우저 저장소)** 에만 저장돼요.

## 기능
- 서재: 책 검색으로 표지·저자 자동 입력, 상태(읽는 중/완독/읽고 싶음/중단), 별점·한줄평
- 기록하기: 날짜, 읽은 쪽(어디부터–어디까지), 메모
- 인상 깊은 문구: 🎤 음성 입력 · 📷 사진 글자 인식(OCR) · ⌨️ 직접 입력, 쪽수·태그·내 생각
- 문구 모음: 검색, 즐겨찾기, 책별·태그별 보기
- 문구 이미지 카드: 배경 4종, 명조/고딕, 1:1 · 4:5 · 9:16, 저장·공유
- 캘린더: 읽은 양에 따라 진해지는 달력, 월간 통계, 월별 완독
- 홈: 연속 독서일, 지금 읽는 책, 오늘의 문구, 백업 알림
- 설정: JSON 백업/복원, 저장 공간 보호 요청, 카카오 책 검색 키

## 폰에서 쓰려면 — 인터넷 주소(HTTPS)에 올리기
마이크와 카메라는 **https 주소**에서만 동작해요. 무료로 올리는 가장 쉬운 방법:

### 방법 A. GitHub Pages (추천 — 주소가 계속 유지됨)
1. github.com 가입 → 오른쪽 위 **+ → New repository** → 이름 예: `reading-log` → **Public** → Create
2. **uploading an existing file** 링크 → 이 폴더 안의 파일 전부(`icons` 폴더 포함)를 끌어다 놓기 → Commit
3. 저장소의 **Settings → Pages** → Branch를 `main` / `(root)` 로 → Save
4. 1~2분 뒤 `https://<아이디>.github.io/reading-log/` 로 열려요

### 방법 B. Netlify
1. netlify.com 가입 → **Add new site → Deploy manually**
2. 이 폴더를 통째로 끌어다 놓기 → 주어진 `https://….netlify.app` 주소로 열기

> ⚠️ 기록은 **주소마다 따로** 저장돼요. 한 달 동안 같은 주소를 쓰고, 주소를 바꿀 땐 먼저 설정 → 백업 파일을 받은 뒤 새 주소에서 복원하세요.

## 폰에 앱처럼 설치
1. 안드로이드 **크롬**으로 주소 열기
2. 메뉴(⋮) → **홈 화면에 추가** (또는 "앱 설치")
3. 설치 후 앱에서 설정 → **브라우저가 기록을 지우지 않게 요청** 누르기

## 기능별 참고
- **음성 입력**: 크롬의 음성 인식을 써요(인터넷 필요). 한 번 누르면 한 문장을 듣고 멈추고, 다시 누르면 이어서 붙어요.
- **사진 OCR**: Tesseract.js(한국어). 처음 한 번 한국어 데이터(수 MB)를 받아요. 밝은 곳에서 페이지를 평평하게 찍으면 잘 읽혀요.
- **책 검색**: 키가 없으면 Google Books → Open Library 순으로 찾아요. 한국 책은 결과가 적을 수 있어서, 설정에 **카카오 REST API 키**를 넣는 걸 추천해요 (developers.kakao.com → 내 애플리케이션 → 앱 만들기 → 앱 키의 REST API 키).
  (콘솔의 **앱 → 플랫폼 키 → REST API 키**. 도메인 등록은 필요 없어요.)
- **책 그만 읽기·삭제**: 책 상세 오른쪽 위 ⋯ 또는 맨 아래 버튼 → '읽기 중단'(기록은 남기고 '중단'에 보관) 또는 '서재에서 삭제'(좋았던 문구만 남기기 선택 가능).
- **백업**: 데이터가 쌓였는데 일주일 넘게 백업하지 않으면 홈에 알림이 떠요.

## PC에서 미리 보기
PowerShell에서 이 폴더로 이동해 `./serve.ps1` 실행 → http://localhost:8080
(마이크는 PC 크롬에서도 localhost면 동작해요)

## 파일 구조 (안드로이드 이전 대비)
| 파일 | 역할 |
|---|---|
| `index.html` | 화면 틀, 하단 탭바 |
| `styles.css` | 디자인 (밤의 독서등 색감) |
| `app.js` | 화면들과 동작 |
| `features.js` | 음성 인식, OCR, 책 검색, 이미지 카드 |
| `db.js` | IndexedDB 저장소 |
| `sw.js`, `manifest.webmanifest`, `icons/` | 홈 화면 설치·오프라인 |

데이터 구조는 안드로이드(Room DB)로 그대로 옮길 수 있게 세 테이블로 나눴어요.
```
books    : id, title, author, cover, color, totalPages, status, startDate, endDate, rating, review, createdAt, updatedAt
sessions : id, bookId, date, startPage, endPage, memo, createdAt, updatedAt
quotes   : id, bookId, sessionId, date, text, page, tags[], thought, source(voice|ocr|text), fav, createdAt, updatedAt
```
백업 JSON 파일이 이 구조 그대로라서, 안드로이드 앱에서 "백업 가져오기"만 만들면 한 달치 기록을 옮길 수 있어요.
