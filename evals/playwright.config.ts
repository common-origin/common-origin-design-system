import { defineConfig, devices } from '@playwright/test'

// The acceptance specs for the agent evals (#428). evals/run.mjs runs them against each run's
// built fixture app, served at EVAL_BASE_URL. See evals/README.md.
export default defineConfig({
  testDir: 'tasks',
  testMatch: '**/accept.spec.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 20_000,
  expect: { timeout: 3_000 },
  reporter: [['json']],
  use: { baseURL: process.env.EVAL_BASE_URL ?? 'http://localhost:4317' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
