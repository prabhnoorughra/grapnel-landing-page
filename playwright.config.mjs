import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4121";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: { command: "npm start -- --port 4121", url: baseURL },
});
