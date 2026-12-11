import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    name: 'taskbrief-api/ignores',
    ignores: ['node_modules/**', 'coverage/**', 'test-results/**'],
  },
  {
    name: 'taskbrief-api/source',
    files: ['src/**/*.js', 'scripts/**/*.js', 'test/**/*.js', '*.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.es2021,
      },
    },
    rules: {
      ...js.configs.recommended.rules,
    },
  },
];
