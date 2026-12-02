/**
 * Team 1 · CS 4750-01 Mobile App Development · Fall 2026
 * Color Clash — eslint.config.js
 *
 * ESLint setup for `npm run lint`. Uses Expo's preset rules and skips the
 * generated dist/ folder. Edit this file only to change lint rules.
 */

// https://docs.expo.dev/guides/using-eslint/
// ESLint helper that builds the flat config array.
const { defineConfig } = require('eslint/config');
// Expo's recommended lint rules in flat-config format.
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  // Apply Expo's rules to all files.
  expoConfig,
  {
    // Build output; generated code is not linted.
    ignores: ['dist/*'],
  },
]);
