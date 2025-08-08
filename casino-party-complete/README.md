# Casino Party — Static Complete Version (Firebase-ready)

이 저장소는 **완전한 정적 웹사이트**입니다. Firebase Realtime Database를 사용해 실시간 채팅, 방, 점수판, 로그 기능을 제공합니다.

## 사용법 (초간단)
1. Firebase 콘솔에서 새 프로젝트 생성.
2. Realtime Database 생성 (테스트 모드로 시작 가능).
3. Firebase 프로젝트의 웹앱에서 `firebaseConfig` 객체 복사.
4. `app.js` 파일 상단의 `firebaseConfig` 객체(// YOUR_FIREBASE_CONFIG)에 붙여넣기.
   - 또는 브라우저 콘솔에서 `__setFirebaseConfig({...})` 호출로도 적용 가능.
5. GitHub 저장소에 파일 업로드 후 **Settings → Pages** 에서 Pages 활성화.
   - 또는 로컬에서 `index.html` 파일을 열어 기능 확인(단, Firebase 설정 필요).

## 배포
- GitHub에 업로드 후 Pages를 활성화하면 `https://<yourname>.github.io/<repo>/` 주소로 접속 가능.
- 또는 Vercel에 업로드해 배포 가능.

## 도움 필요하면
Firebase의 `firebaseConfig` 값을 이 채팅에 붙여넣어 주세요. 제가 `app.js` 완성본으로 바꿔 드릴게요.
