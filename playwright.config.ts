import { defineConfig } from "@playwright/test";

const APP = "http://localhost:3100";
const FAKE_SUPABASE = "http://127.0.0.1:54999";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL: APP, trace: "retain-on-failure" },
  webServer: [
    { command: "node e2e/fake-supabase.mjs", url: `${FAKE_SUPABASE}/health` },
    {
      command: "npx next build && npx next start -p 3100",
      url: APP,
      timeout: 180_000,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: FAKE_SUPABASE,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
      },
    },
  ],
});
