import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import importPlugin from "eslint-plugin-import";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      import: importPlugin,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
      // Domain isolation: features can only import from shared/, layout/, integrations/, app/
      // and from their OWN feature folder. Cross-feature imports are forbidden.
      "import/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: "./src/features/account",
              from: "./src/features",
              except: ["./account"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/admin",
              from: "./src/features",
              except: ["./admin"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/auth",
              from: "./src/features",
              except: ["./auth"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/banners",
              from: "./src/features",
              except: ["./banners"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/landing",
              from: "./src/features",
              except: ["./landing"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/orders",
              from: "./src/features",
              except: ["./orders"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/services",
              from: "./src/features",
              except: ["./services"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/support",
              from: "./src/features",
              except: ["./support"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/voice",
              from: "./src/features",
              except: ["./voice"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            {
              target: "./src/features/wallet",
              from: "./src/features",
              except: ["./wallet"],
              message: "Cross-feature imports are forbidden. Use shared/ or import from the feature's barrel.",
            },
            // shared/ must NOT depend on features/ or layout/ (keep it pure)
            {
              target: "./src/shared",
              from: "./src/features",
              message: "shared/ must not depend on features/. Move the code to shared/ or invert the dependency.",
            },
            {
              target: "./src/shared",
              from: "./src/layout",
              message: "shared/ must not depend on layout/. Keep shared primitives independent.",
            },
          ],
        },
      ],
    },
    settings: {
      "import/resolver": {
        typescript: { project: "./tsconfig.json" },
        node: true,
      },
    },
  },
);
