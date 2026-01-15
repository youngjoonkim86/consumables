
# ⚙️ 스마트 부품 발주 시스템 배포 가이드

이 프로젝트를 GitHub에 올리고 Cloudflare Tunnel을 통해 외부에서 접속하는 방법입니다.

## 1. GitHub에 소스코드 올리기

1. GitHub에서 새로운 저장소(Repository)를 생성합니다.
2. 터미널(또는 명령 프롬프트)을 열고 아래 명령어를 순서대로 입력합니다.

```bash
# 로컬 저장소 초기화
git init

# 파일 추가
git add .
git commit -m "Initial commit - Smart Parts Ordering System V8"

# GitHub 연결 (저장소 주소를 본인의 것으로 변경하세요)
git remote add origin https://github.com/사용자아이디/저장소이름.git
git branch -M main
git push -u origin main
```

## 2. 로컬 실행 및 Cloudflare Tunnel 배포 (trycloudflare)

Cloudflare Tunnel을 사용하면 복잡한 설정 없이 로컬에서 실행 중인 앱을 `https://random-name.trycloudflare.com` 형태의 공인 URL로 즉시 배포할 수 있습니다.

### 단계 1: 패키지 설치 및 실행
```bash
npm install
npm run dev
```
*기본적으로 http://localhost:5173 에서 앱이 실행됩니다.*

### 단계 2: 터널 생성 (새 터미널 창에서 실행)
```bash
npx cloudflared tunnel --url http://localhost:5173
```

### 단계 3: 주소 확인
터미널 로그에 나타나는 **`https://[고유이름].trycloudflare.com`** 주소로 접속하면 전 세계 어디서든 이 시스템에 접근할 수 있습니다.

## 3. Google Apps Script(Backend) 연결 주의사항
- 앱 접속 후 **[클라우드 설정]** 탭에서 생성한 구글 앱 스크립트의 **웹 앱 URL**을 입력하고 저장해야 데이터 동기화가 시작됩니다.
- 구글 앱 스크립트 배포 시 `액세스 권한: 모든 사용자(Anyone)` 설정을 반드시 확인하세요.

## 4. 환경 변수
- Gemini AI 기능을 사용하려면 시스템 환경 변수에 `API_KEY`가 설정되어 있어야 합니다.
