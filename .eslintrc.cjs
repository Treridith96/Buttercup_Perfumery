/* Minimal ESLint config — the goal is to fail CI on stray console.log and
 * the most embarrassing footguns, not to enforce a full style guide. The
 * formatter is handled by Vite + IDE preferences.
 */
module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    // Block console.log from being committed. console.warn / .error are fine —
    // they're how we surface genuine problems to support engineers in prod.
    'no-console': ['error', { allow: ['warn', 'error'] }],
    'no-debugger': 'error',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
  },
  ignorePatterns: [
    'dist/',
    'node_modules/',
    'public/config.js', // intentionally assigns to window.__CONFIG__
  ],
}
