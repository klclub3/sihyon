# 오늘의 알

초등학교 1~6학년이 매일 10문제를 풀고 알을 깨워 새 친구를 만나는 휴대폰용 학습 게임입니다.

- **학습 길**: 10문제를 풀면 알 조각 하나(하루 5개까지), 조각 5개면 친구가 태어나는 '오늘의 알'(20단계), 지역 6곳을 여행하는 '모험'
- **미션**: 출석 도장, 날마다 바뀌는 미션 5개, 보물 상자
- **놀이터**: 몬스터 대결, 60초 구름 계단, 과목별 연습
- **친구들**: 짝꿍마다 다른 힌트 능력과 등급, 친구 60명, 별로 하는 뽑기(꽝 포함, 확률은 `js/app.js`의 `RATE`·`MISS`)와 꾸미기 아이템 52개, 진짜 선물로 바꾸는 선물권(`js/quest.js`의 `TICKETS`). 돈으로 사는 것은 없습니다
- **기록**: 달력, 과목별 정답률과 단계, 오답 노트와 더 공부할 것, 가족 코드

난이도는 과목마다 1~18단계(한 학년이 기본·응용·심화 세 단계)이고, 맞힐수록 올라 다음 학년 내용으로 이어집니다.

과목: 1학년은 국어·수학·통합교과·영어, 2학년은 여기에 상식, 3~6학년은 국어·수학·사회·과학·영어·상식 (영어는 학교에서는 3학년부터라 1·2학년은 미리 해 보는 기초 영어)

## 파일

| 파일 | 내용 |
| --- | --- |
| `bank/` | 문제은행 원본(v2, 7,728문제)과 안내, 검증 도구 |
| `bank/more/` | 나중에 더한 문제(글). 한 줄이 문제 한두 개. 더한 수학은 `tools/more-math.js` |
| `js/bank/` | 앱이 읽는 문제은행. `node tools/build-bank.js`로 위의 것들을 모아 다시 만듭니다 |
| `js/say.js` | 문제 글을 소리 내어 읽을 우리말로 바꾸기 |
| `js/pics.js` | 그림 문제를 만들고 그리는 규칙 |
| `backup/v1/` | 예전 문제 원본 (앱에서는 쓰지 않음) |
| `js/quest.js` | 모험 이야기와 매일 미션 |
| `js/questions.js` | 난이도에 맞는 문제 고르기, 영어 첫걸음, 끝없는 수학 연습 |
| `js/art.js` | 캐릭터와 그림 |
| `js/app.js` | 화면, 저장, 게임 |
| `js/sound.js` | 배경음악 네 곡과 효과음 (파일 없이 악보로 연주) |
| `js/clean.js` | 저장 기록 검사 (앱과 서버가 함께 사용) |
| `api/family.js`, `lib/family.js` | 가족 코드 서버 (Vercel + Neon) |

## Vercel + Neon에 올리기

1. [vercel.com](https://vercel.com)에 GitHub 계정으로 가입하고 **Add New → Project**에서 `sihyon`을 가져와 **Deploy**를 누릅니다. 설정은 바꾸지 않습니다.
2. 프로젝트의 **Storage** 탭에서 **Neon**을 만들어 연결합니다. 지역은 **Singapore**를 고릅니다. 연결하면 `DATABASE_URL`이 자동으로 들어갑니다.
3. **Deployments**에서 맨 위 배포의 메뉴를 열고 **Redeploy**를 누릅니다. 표는 처음 쓸 때 서버가 알아서 만듭니다.

Neon을 따로 만들었다면 접속 주소를 프로젝트의 **Settings → Environment Variables**에 `DATABASE_URL`이라는 이름으로 넣습니다. 이 주소에는 비밀번호가 있으니 코드나 채팅에 넣지 마세요.

## 기록 저장

기록은 먼저 휴대폰(localStorage)에 저장되고, 가족 코드를 만들면 Neon에도 저장됩니다. 코드 하나에 아이를 10명까지 담습니다. 서버에는 별명과 학습 기록만 두고, 코드는 알아볼 수 없게 바꿔서(SHA-256) 저장합니다. 그래서 잃어버린 코드는 찾아 줄 수 없습니다. 같은 아이를 두 기기에서 따로 했다면 더 많이 한 쪽의 기록이 남습니다.

## 실행과 검사

```
npm install
npm run check               # 문제 형식과 수학 정답
npm run test:api            # 가족 코드 서버
npm run test:family         # 휴대폰 두 대로 가족 코드 써 보기 (playwright 필요)
node tests/learn.js   # 영어 첫걸음, 그림 문제, 문제은행 받기
node tests/arena.js   # 한 달 출석, 요일 던전, 도전탑
node tests/export.js 폴더   # 문제 전체를 학년별 글 파일로 (검토용)
node tests/sound.js         # 음악과 효과음을 소리로 만들어 크기 확인, 화면마다 곡이 바뀌는지 (playwright 필요)
node tests/play.js          # 앱을 처음부터 끝까지 눌러 보기 (playwright 필요)
```

## 안드로이드 앱 (APK)
`android/` 는 sihyon.vercel.app 을 전체 화면으로 여는 앱입니다. 문제나 화면을 고쳐도 APK를 다시 만들 필요가 없습니다.
주소창을 없애려면 사이트에 `.well-known/assetlinks.json` 이 올라가 있어야 합니다. 서명 열쇠는 저장소에 넣지 않습니다.
만들기: `cd android && TODAYEGG_KEYSTORE=열쇠파일 TODAYEGG_PASS=비밀번호 gradle assembleRelease`
