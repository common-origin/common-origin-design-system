import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import globals from 'globals'

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      '.next/**',
      'coverage/**',
      'public/**',
      '.rollup.cache/**',
      // Claude Code worktrees are separate checkouts of this repository
      '.claude/worktrees/**',
      'next-env.d.ts',
      'src/styles/tokens.ts',
      // The eval fixture app and reference pages compile in the fixture, against the packed package (evals/README.md)
      'evals/fixture/**',
      'evals/tasks/*/reference/**',
      'evals/tasks/*/start/**',
      'evals/results/**',
      // The eval sessions' own Claude Code config (git-ignored): plugins and caches, not this repo's code
      'evals/.claude-config/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // Separate entries: spreading both presets into one object would let jsx-runtime's `rules` replace recommended's.
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    ...react.configs.flat.recommended,
    settings: { react: { version: 'detect' } },
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    ...react.configs.flat['jsx-runtime'],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs}'],
    rules: {
      // Quotes and apostrophes in JSX text render fine; still catch the characters that signal JSX typos.
      'react/no-unescaped-entities': ['error', { forbid: ['>', '}'] }],
    },
  },
  {
    // TypeScript already checks props
    files: ['**/*.{ts,tsx}'],
    rules: { 'react/prop-types': 'off' },
  },
  reactHooks.configs.flat['recommended-latest'] ?? reactHooks.configs['recommended-latest'],
  jsxA11y.flatConfigs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true, argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'jest.setup.js'],
    languageOptions: { globals: { ...globals.jest } },
  },
  {
    // jest.mock factories are hoisted, so they must use require(); the mocked components aren't typed
    files: ['jest.setup.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off', 'react/prop-types': 'off' },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: { ...globals.node } },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },

  // Known backlog: warnings, not errors, so CI passes today. `npm run lint` uses --max-warnings,
  // so the count can only go down. Promote each rule to 'error' once its warnings are fixed.
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { ignoreRestSiblings: true, argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
      // React Compiler rules: fixing these changes component behaviour, so each needs its own PR with tests.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',
    },
  },
  {
    // Decision 0041: components read tokens as CSS variables through src/lib/cssTokens, never the
    // resolved values in tokens.json, or a mode can't reach them. A value read as data (a duration
    // parsed for a timer) is the exception, behind a commented eslint-disable.
    files: ['src/components/**/*.{ts,tsx}', 'src/lib/styleUtils.ts', 'src/lib/tokenAliases.ts', 'src/lib/usePresence.ts'],
    ignores: ['**/*.docs.tsx', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/styles/tokens.json', '@/styles/tokens.json'],
              message: 'Components read tokens as CSS variables (decision 0041): import tokens from src/lib/cssTokens.',
            },
          ],
        },
      ],
    },
  },
  {
    // Decision 0014: components never use base tokens; they use semantic or component tokens.
    // Also covers src/lib/styleUtils.ts, which ships in the package and styles components.
    files: ['src/components/**/*.{ts,tsx}', 'src/lib/styleUtils.ts'],
    ignores: ['**/*.docs.tsx', '**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[object.name='tokens'][property.name='base']",
          message: 'Components must not use base tokens (decision 0014). Use a semantic or component token.',
        },
        {
          // Tokens are CSS variables (decision 0041), and `-var(…)` is invalid CSS, so the browser
          // drops the whole declaration. Negate with calc(-1 * …) instead.
          selector: 'TemplateElement[value.raw=/[\\s:(,]-$/]',
          message: 'A minus sign before an interpolated token makes `-var(…)`, which is invalid CSS (decision 0041). Use calc(-1 * ${token}).',
        },
        {
          selector: "VariableDeclarator[init.name='tokens'] > ObjectPattern > Property[key.name='base']",
          message: 'Components must not use base tokens (decision 0014). Use a semantic or component token.',
        },
        // P3: colours and z-index layers come from tokens (#34). Stacking inside one component (-1, 0, 1) may use literals (decision 0013).
        {
          selector: 'Literal[value=/^\\s*#[0-9a-f]{3,8}\\s*$|\\b(rgb|hsl)a?\\(/i]:not(JSXAttribute[name.name=/^(href|id|aria-)/] > Literal):not(Property > Literal.value)',
          message: 'Hard-coded colour (P3). Use a semantic or component colour token.',
        },
        {
          selector: "Property:not([key.name=/^(href|id|label|title|aria-[a-z]+|aria[A-Z][a-zA-Z]*)$/], [key.value=/^(href|id|label|title|aria-[a-z]+|aria[A-Z][a-zA-Z]*)$/]) > Literal.value[value=/#[0-9a-f]{3,8}\\b|\\b(rgb|hsl)a?\\(/i]",
          message: 'Hard-coded colour (P3). Use a semantic or component colour token.',
        },
        {
          selector: 'TemplateLiteral[expressions.length=0]:not(TaggedTemplateExpression > TemplateLiteral) > TemplateElement[value.raw=/^\\s*#[0-9a-f]{3,8}\\s*$|\\b(rgb|hsl)a?\\(/i]',
          message: 'Hard-coded colour (P3). Use a semantic or component colour token.',
        },
        {
          selector: 'TaggedTemplateExpression > TemplateLiteral > TemplateElement[value.raw=/#[0-9a-f]{3,8}\\b|\\b(rgb|hsl)a?\\(/i]',
          message: 'Hard-coded colour (P3). Use a semantic or component colour token.',
        },
        {
          selector: 'TemplateElement[value.raw=/z-index\\s*:\\s*[+-]?0*([2-9]|[1-9][0-9])/i]',
          message: 'Hard-coded z-index layer (decision 0013). Use semantic.zIndex; only -1, 0 and 1 may be literals.',
        },
        {
          selector: "Property:matches([key.name='zIndex'], [key.value='zIndex']) > Literal[value>1], Property:matches([key.name='zIndex'], [key.value='zIndex']) > UnaryExpression[operator=/^[+-]$/] > Literal[value>1], Property:matches([key.name='zIndex'], [key.value='zIndex']) > Literal.value[value=/^\\s*[+-]?0*([2-9]|[1-9][0-9])/]",
          message: 'Hard-coded z-index layer (decision 0013). Use semantic.zIndex; only -1, 0 and 1 may be literals.',
        },
        {
          selector: 'TaggedTemplateExpression > TemplateLiteral > Literal[raw=/^[0-9.]+$/], TaggedTemplateExpression > TemplateLiteral > UnaryExpression > Literal[raw=/^[0-9.]+$/], TaggedTemplateExpression > TemplateLiteral > ArrowFunctionExpression > Literal.body[raw=/^[0-9.]+$/], TaggedTemplateExpression > TemplateLiteral > ArrowFunctionExpression > UnaryExpression.body > Literal[raw=/^[0-9.]+$/]',
          message: 'Numeric literal interpolated into CSS. Use a token (P3). A permitted literal, such as local stacking z-index -1, 0 or 1, goes straight in the CSS text.',
        },
      ],
    },
  },
)
