import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const studioServerUrl = process.env.HYPERFRAMES_STUDIO_SERVER_URL?.trim() ?? "";

export default defineConfig({
  plugins: [react()],
  base: "./",
  define: {
    __HF_STUDIO_SERVER_URL__: JSON.stringify(studioServerUrl)
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true
  },
  build: {
    target: "es2022",
    sourcemap: false
  }
});
