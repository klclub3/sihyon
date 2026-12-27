# 오늘의 알

초등학교 1~6학년이 매일 10문제를 풀고 알을 깨워 새 친구를 만나는 휴대폰용 학습 게임입니다.

- **학습 길**: 하루 10문제(여러 과목)를 풀면 알에서 친구가 태어납니다. 친구는 모두 30명입니다.
- **놀이터**: 60초 게임 '구름 계단', 과목별 연습, 틀린 문제 다시 풀기
- **기록**: 연속 일수, 달력, 과목별 정답률

과목: 1~2학년은 국어·수학·통합교과, 3~6학년은 국어·수학·사회·과학·영어

## 파일

| 파일 | 내용 |
| --- | --- |
| `js/data.js` | 문제 은행. 한 줄에 한 문제라 쉽게 추가할 수 있습니다 |
| `js/questions.js` | 수학 문제를 만드는 규칙, 하루 문제 뽑기 |
| `js/art.js` | 캐릭터와 그림 |
| `js/app.js` | 화면, 저장, 게임 |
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
node tests/play.js          # 앱을 처음부터 끝까지 눌러 보기 (playwright 필요)
```
