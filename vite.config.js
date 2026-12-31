import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Os pedidos a /api-carros são reencaminhados pelo Vite para a Opendatasoft.
const proxy = {
  '/api-carros': {
    target: 'https://public.opendatasoft.com',
    changeOrigin: true,
    rewrite: (path) =>
      path.replace(/^\/api-carros/, '/api/explore/v2.1/catalog/datasets/all-vehicles-model'),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
