// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'build/*', 'ios/*', 'android/*', '.worktrees/*', '.design-sync/*', 'design/*', 'node_modules/*'],
  },
  {
    // Nuzzle doesn't use the React Compiler. It keeps the latest values in refs on purpose, so a Watch
    // tap or an Undo that runs after later renders acts on what is on screen now, and it reads the clock
    // while drawing so times are always fresh. These compiler only rules would flag both patterns.
    rules: {
      'react-hooks/refs': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    // the Node scripts are CommonJS
    files: ['scripts/**/*.js', 'plugins/**/*.js', 'targets/**/*.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/__tests__/**'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);
