import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Відносні шляхи: зібраний сайт працює з будь-якої папки, зокрема на GitHub Pages.
  base: './',
  plugins: [react()],
  // Логіка тестується без браузера. Тести екранів самі вмикають jsdom першим рядком файлу.
  test: { environment: 'node', setupFiles: './src/test/setup.ts' },
})
