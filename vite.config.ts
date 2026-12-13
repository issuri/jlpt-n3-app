import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages는 https://issuri.github.io/jlpt-n3-app/ 하위 경로에서 서비스되므로
// 빌드할 때만 base를 저장소 이름으로 지정합니다. (로컬 개발 서버는 그대로 '/')
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/jlpt-n3-app/' : '/',
  plugins: [react(), tailwindcss()],
  server: { host: true },
}))
