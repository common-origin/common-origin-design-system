// The ESLint config evals/run.mjs scores every run with, whichever arm it's in: the design
// system's plugin from this repository, and nothing else. A run's own config isn't used.
import tseslint from 'typescript-eslint'
import commonOrigin from '../../packages/eslint-plugin/index.cjs'

export default [
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  commonOrigin.configs.recommended,
]
