import {defineConfig} from 'vite'
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/synapse-beyond-chaos/' : '/',
  server: {allowedHosts: ['14b017262fb88191a5a6c4d477563e4a--3000--preview.chatgpt.site']}
})
