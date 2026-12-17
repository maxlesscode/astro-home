import { defineConfig } from "astro/config";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  site: process.env.SITE_URL,
  vite: { plugins: [tailwind()] },
});
