import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const url = process.env.TEST_SUPABASE_URL;
const key = process.env.TEST_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.TEST_SUPABASE_SECRET_KEY;
if (!url || !key || !secretKey) {
  throw new Error(
    "Missing TEST_SUPABASE_URL, TEST_SUPABASE_PUBLISHABLE_KEY or TEST_SUPABASE_SECRET_KEY",
  );
}

const APP = "http://localhost:3100";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: APP, trace: "retain-on-failure" },
  webServer: {
    command: "npx next build && npx next start -p 3100",
    url: APP,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
      SUPABASE_SECRET_KEY: secretKey,
    },
  },
});
