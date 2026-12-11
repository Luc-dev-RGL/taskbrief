import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

// Configuration ESLint 9 (flat config) du module Web.
// ESLint 9 est conservé tant que eslint-plugin-react ne déclare pas
// la version 10 comme pair compatible. Les règles JavaScript et React
// recommandées sont activées pour le code source ; les fichiers de
// configuration et les tests E2E reçoivent les globales Node adaptées.
const commonLanguageOptions = {
  ecmaVersion: 'latest',
  sourceType: 'module',
  parserOptions: {
    ecmaFeatures: { jsx: true },
  },
};

export default [
  {
    name: 'taskbrief/ignores',
    ignores: [
      'dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'blob-report/**',
    ],
  },
  {
    name: 'taskbrief/source',
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ...commonLanguageOptions,
      globals: { ...globals.browser, ...globals.es2021 },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      ...js.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      // Le projet est en JavaScript sans PropTypes : la validation des
      // props reste assurée par les tests. L'apostrophe française est
      // légitime dans le texte JSX et ne doit pas être échappée.
      'react/prop-types': 'off',
      'react/no-unescaped-entities': 'off',
    },
  },
  {
    name: 'taskbrief/e2e',
    files: ['e2e/**/*.js'],
    languageOptions: {
      ...commonLanguageOptions,
      globals: { ...globals.browser, ...globals.node, ...globals.es2021 },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
  {
    name: 'taskbrief/config',
    files: ['*.config.js'],
    languageOptions: {
      ...commonLanguageOptions,
      globals: { ...globals.node, ...globals.es2021 },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
];
