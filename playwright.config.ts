import { defineConfig } from "@playwright/test";

const previewURL = "http://127.0.0.1:4173/";
const usePreview = process.env.ECOAIRE_CHECK_PREVIEW === "1";

export default defineConfig({
  webServer: usePreview
    ? {
        command: "npm run preview -- --port 4173 --strictPort",
        url: previewURL,
        reuseExistingServer: false,
      }
    : undefined,
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: {
    baseURL: usePreview ? previewURL : process.env.BASE_URL || previewURL,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1366, height: 900 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 } } },
  ],
});
