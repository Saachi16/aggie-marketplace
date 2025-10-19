import { screenGraphPlugin } from "@animaapp/vite-plugin-screen-graph";
import react from "@vitejs/plugin-react";
import tailwind from "tailwindcss";
import { defineConfig, type Plugin } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Build plugins array and filter falsy entries to satisfy TypeScript when
  // plugins come from different node_modules copies (some plugins bundle vite types).
  // Use PluginOption[] (which includes false) to avoid cross-package type issues
  const plugins = [react(), mode === "development" ? screenGraphPlugin() : false].filter(Boolean) as unknown as Array<Plugin>;

  return {
    plugins,
  publicDir: "./static",
  base: "./",
  server: {
    proxy: {
      // Proxy API calls to the backend during development to avoid CORS issues.
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
    css: {
      postcss: {
        plugins: [tailwind()],
      },
    },
  };
});
