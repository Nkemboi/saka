import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev server is bound to 0.0.0.0 and accepts any Host header so it can be
// reached through the Arena preview proxy (https://{port}-{sandbox}.e2b.app).
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    hmr: {
      clientPort: 443,
      protocol: 'wss',
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
})
