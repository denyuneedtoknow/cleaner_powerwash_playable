// eslint.config.js
import js from "@eslint/js";
import globals from "globals";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import importPlugin from "eslint-plugin-import";
import prettierPlugin from "eslint-plugin-prettier";
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  js.configs.recommended,

  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        language: "readonly",
        version: "readonly",
        buildVersion: "readonly",
      },
    },
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      import: importPlugin,
      prettier: prettierPlugin,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      // React 17+ / 19: React import не потрібен для JSX
      "react/react-in-jsx-scope": "off",

      // Hooks rules
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // Import hygiene (базово, без зайвої жорсткості)
      "import/no-unresolved": "off", // webpack може мати аліаси/asset imports
      "import/order": ["warn", { "newlines-between": "always" }],

      // Prettier rules
      "prettier/prettier": "warn",
    },
  },

  {
    ignores: ["dist/**", "node_modules/**"],
  },
  eslintConfigPrettier,
];
