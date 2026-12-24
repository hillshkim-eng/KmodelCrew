
  # 모델 에이전시 웹사이트

  This is a code bundle for 모델 에이전시 웹사이트. The original project is available at https://www.figma.com/design/ae0VIKZDV49FY7YFIBCbmS/%EB%AA%A8%EB%8D%B8-%EC%97%90%EC%9D%B4%EC%A0%84%EC%8B%9C-%EC%9B%B9%EC%82%AC%EC%9D%B4%ED%8A%B8.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  ## DB 저장 기준

  이 프로젝트의 DB와 Storage 반영 기준은 Hostinger Docker 안의 self-hosted Supabase입니다.

  ```env
  VITE_SUPABASE_URL=http://76.13.189.25:8000
  NEXT_PUBLIC_SUPABASE_URL=http://76.13.189.25:8000
  ```

  새 DB 반영 작업 전에는 아래 명령으로 현재 타깃이 도커 Supabase인지 확인하세요.

  ```bash
  npm run db:check-target
  ```

  ## 관리자 계정 수정

  `.env` 또는 `.env.local`에 아래 값을 설정한 뒤 `npm run admin:sync`를 실행하면 Supabase Auth의 관리자 계정이 생성되거나 업데이트됩니다.

  ```env
  ADMIN_EMAIL=admin@example.com
  ADMIN_PASSWORD=replace-with-a-strong-password
  ADMIN_NAME=관리자
  ```

  기존 관리자 이메일을 다른 이메일로 바꿀 때는 한 번만 `ADMIN_CURRENT_EMAIL`도 함께 지정하세요.

  ```env
  ADMIN_CURRENT_EMAIL=old-admin@example.com
  ADMIN_EMAIL=new-admin@example.com
  ADMIN_PASSWORD=new-password
  ```

  `ADMIN_PASSWORD`는 브라우저에 노출되지 않도록 `VITE_` 접두사를 붙이지 않습니다.
