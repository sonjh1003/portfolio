import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: GitHub Pages 주소가 https://<아이디>.github.io/<저장소 이름>/ 이므로
// 저장소 이름과 똑같이 맞춰야 한다. 저장소 이름이 다르면 이 값만 바꾼다.
export default defineConfig({
  base: '/portfolio/',
  plugins: [react()],
});
