import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    // Mirrors tsconfig.json "paths": every @/ alias resolves under src/
    '^@/tokens$': '<rootDir>/src/styles/tokens.json',
    // Components read tokens as CSS variables (decision 0041), which jsdom can't resolve, so unit
    // tests see the resolved values; the browser specs check the variables
    '^(@/lib|.*/lib|\\.)/cssTokens$': '<rootDir>/src/styles/tokens.json',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testEnvironment: 'jest-environment-jsdom',
  collectCoverageFrom: [
    'src/components/**/*.{js,jsx,ts,tsx}',
    'lib/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/*.docs.{js,jsx,ts,tsx}',
  ],
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/dist/',
    // Playwright browser checks run with `npm run test:e2e`, not Jest
    '<rootDir>/e2e/',
    // The agent evals run with node evals/run.mjs (evals/README.md)
    '<rootDir>/evals/',
    // Claude Code worktrees are separate checkouts of this repository
    '<rootDir>/.claude/worktrees/',
  ],
  // and the eval sessions' own Claude Code config, whose plugins have package.json files of their own
  modulePathIgnorePatterns: ['<rootDir>/.claude/worktrees/', '<rootDir>/evals/.claude-config/'],
  transform: {
    '^.+\\.(js|jsx|mjs|ts|tsx)$': ['babel-jest', { 
      presets: ['next/babel'],
      plugins: [
        ['babel-plugin-styled-components', {
          ssr: true,
          displayName: true,
          preprocess: false
        }]
      ]
    }],
  },
  transformIgnorePatterns: [
    '/node_modules/',
    '^.+\\.module\\.(css|sass|scss)$',
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(customJestConfig)