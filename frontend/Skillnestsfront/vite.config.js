import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode === 'production') {
    const { VITE_API_URL: apiUrl } = loadEnv(mode, '.', '')

    if (!apiUrl) {
      throw new Error('Set VITE_API_URL to the deployed backend API URL before building for production.')
    }

    let parsedApiUrl

    try {
      parsedApiUrl = new URL(apiUrl)
    } catch {
      throw new Error('VITE_API_URL must be an absolute HTTPS URL ending in /api.')
    }

    const localHosts = ['localhost', '127.0.0.1', '::1', '[::1]']
    const apiPath = parsedApiUrl.pathname.replace(/\/+$/, '')

    if (
      parsedApiUrl.protocol !== 'https:' ||
      localHosts.includes(parsedApiUrl.hostname) ||
      apiPath !== '/api'
    ) {
      throw new Error('VITE_API_URL must be a public HTTPS backend URL ending in /api; localhost URLs are not valid for production.')
    }
  }

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react()],
  }
})
