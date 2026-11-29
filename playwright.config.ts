import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  use: { baseURL: 'http://localhost:4173', colorScheme: 'dark', locale: 'pt-BR' },
  webServer: {
    command: 'npx vite build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/Riichi-Manager/',
    reuseExistingServer: false,
    timeout: 300000,
  },
})
