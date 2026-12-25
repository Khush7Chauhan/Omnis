import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig(
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    "src/App.js",
    "src/App.test.js",
    "src/contexts/AuthContext.jsx",
    "src/index.js",
    "src/pages/**",
    "src/utils/**",
  ]),
);
