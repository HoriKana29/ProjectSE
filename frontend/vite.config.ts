import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // proxy เฉพาะตอน dev (npm run dev) เท่านั้น ไม่มีผลกับ production build
  // ทำให้โค้ดฝั่ง frontend เรียก /api และ /socket.io แบบ relative ได้เหมือนกัน
  // ทั้งตอน dev และตอนรันหลัง nginx ใน container
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        // ห้ามเปิด changeOrigin เพราะ backend เทียบ header Origin
        // กับ FRONTEND_ORIGIN (http://localhost:5173) แบบตรงตัว
        changeOrigin: false,
      },
      '/socket.io': {
        target: 'http://localhost:3000',
        changeOrigin: false,
        ws: true,
      },
    },
  },
})
