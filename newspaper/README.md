# 사돈일보 웹 에디터 (newspaper/)

상견례 신문 **사돈일보**를 누구나 자기 가족 이야기로 채워 **A3 인쇄용 PDF**로 저장할 수 있는 정적 웹 에디터.
로그인·결제·서버가 없다. 모든 입력과 사진은 방문자 브라우저(localStorage)에만 남는다.

- 만든 사람: 빡지 (@ginapie_wedding)
- 지면 크기: A3 가로 420 × 297 mm, 2면 (지면 좌표계 1587 × 1122 px)

## 파일 구성

```
newspaper/
  index.html          화면 + 두 지면(1면·2면) 마크업
  css/newspaper.css   지면(신문) 디자인 — A3 좌표계, 인쇄 스타일
  css/editor.css      에디터 UI(상단바·편집 패널·미리보기)
  js/data.js          기본 예시 데이터(가상 인물) — 초기화 시 이 값으로
  js/app.js           상태·렌더·사진·자동저장·PDF/PNG 내보내기
  assets/             신문지 그레인 타일 + 사진 플레이스홀더(AI 인물 사진 없음)
  vendor/             html2canvas 1.4.1, jsPDF 2.5.1 (자체 호스팅, CDN 불필요)
```

## 배포

정적 호스팅이면 어디든 된다. 모든 경로가 상대경로라 하위 폴더(GitHub Pages 프로젝트 페이지)에서도 동작한다.

```
https://<계정>.github.io/wedding-kit/newspaper/index.html
```

GitHub Pages 기준: 저장소 루트에 이 폴더를 `newspaper/`로 커밋 → Settings › Pages › Branch: main / root.
`.nojekyll` 파일을 저장소 루트에 두면 Jekyll 처리를 건너뛴다.

## 동작

| 기능 | 설명 |
| --- | --- |
| 실시간 편집 | 입력 즉시 지면 반영. 넘치는 글자는 칸에 맞게 자동으로 작아진다(`data-fit`). |
| 사진 | 최대 1000px로 줄여 JPEG 저장, 프레임에 맞춰 자동 크롭(`background-size: cover`), 흑백 변환본을 별도 생성해 PDF에도 그대로 반영. |
| 자동 저장 | 700ms 디바운스로 `localStorage['sgy_newspaper_v3']`. 사진이 많아 용량이 차면 안내 문구 표시. |
| 초기화 | 상단바·패널의 "예시로 초기화" → 예시 데이터로 복귀. |
| A3 PDF | html2canvas(scale 2.5 ≈ 240dpi) → jsPDF, 420×297mm 2페이지. 파일명 `사돈일보_A3_인쇄용.pdf`. |
| PNG | 1면·2면 각각 `사돈일보_1면.png`, `사돈일보_2면.png` (3967 × 2805). |
| 인쇄 | `@media print` + `@page { size: A3 landscape }` — 브라우저 인쇄로도 A3 2장 출력 가능. |

## 고칠 때

- **예시 문구**: `js/data.js`의 `DEFAULT`만 고치면 된다(실제 가족 이름·생년월일 금지).
  기본 예시는 원작 사돈일보의 문구·말투·구성(2세 계획 / 단독 메인 / 부모님께 한마디 / 화제의 인물 / 심층취재 / 결혼준비 / 가계도+TMI)을 그대로 따르고, 이름·날짜·장소만 가상값(김하늘·이봄 / 루미에르 가든·한옥마루)으로 바꿔 둔 상태다.
- **색·활자**: `css/newspaper.css` 상단 `:root` 변수(`--paper`, `--ink`, `--accent`, `--serif`).
- **지면 칸 높이**: 고정 높이를 바꾸면 `data-fit` 자동 축소가 함께 동작한다. 넘침은 `[data-fit]` 요소의 `scrollHeight > clientHeight`로 확인.
- **가계도**: `p2.tree.groom|bride` — `father/mother/children[]`(+`spouse`, `kids[]`). 지면은 CSS 연결선(`.conn-stem`·`.conn-bus`·`.conn-kids`)만으로 그려져 인원이 늘어도 깨지지 않는다(아바타 크기는 인원수에 따라 자동 축소).
- 웹폰트는 Google Fonts(Noto Serif KR / Noto Sans KR) + 시스템 폴백. 오프라인 fallback은 `--serif`, `--sans` 스택 참고.

## 검증 기록

- 데스크톱 1280×800 / 모바일 390×844에서 콘솔 에러 0건
- 텍스트·가계도 수정 → 미리보기 즉시 반영 확인
- PDF 2페이지 420×297mm, PNG 3967×2805 생성 확인
- 사진 업로드(1800×1200 → 1000×667 리사이즈) · 흑백 변환 · 새로고침 복원 확인
