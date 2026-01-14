import { defineConfig } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";
import eslintPluginEslintPlugin from "eslint-plugin-eslint-plugin";
import importEslintPlugin from "eslint-plugin-import";
import js from "@eslint/js";

const ignoredFiles: string[] = [".git/**", "./development_scripts/**", "./test/**", "./dist/**", "./tsbuildinfo/**", "./node_modules/**"];
// function addIgnoresToConfigs<T>(config: T, ..._args: any): T {
//     if (config instanceof Array) {
//         return config.map(addIgnoresToConfigs) as T;
//     }
//     // Stops the configs from applying on ignored files.
//     return Object.defineProperties(Object.defineProperties({}, Object.getOwnPropertyDescriptors(config as any)), {
//         ignores: { value: ignoredFiles, writable: true, configurable: true },
//     }) as T;
// }

export default defineConfig(
    {
        name: "dev/src-extends",
        files: ["src/**"],
        extends: [
            js.configs.recommended,
            tseslint.configs.eslintRecommended,
            tseslint.configs.recommendedTypeChecked,
            importEslintPlugin.flatConfigs.recommended,
            importEslintPlugin.flatConfigs.typescript,
            eslintPluginEslintPlugin.configs.recommended,
        ],
    },
    {
        name: "dev/not-src-extends",
        extends: [
            js.configs.recommended,
            tseslint.configs.eslintRecommended,
            tseslint.configs.recommended,
            importEslintPlugin.flatConfigs.recommended,
            importEslintPlugin.flatConfigs.typescript,
            eslintPluginEslintPlugin.configs.recommended,
        ],
        ignores: [...ignoredFiles, "src/**"],
    },
    {
        name: "dev/main",
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            globals: {
                ...globals.es2015,
                ...globals.node,
            },
            parser: tseslint.parser,
        },
        plugins: {
            "eslint-plugin": eslintPluginEslintPlugin,
        },
        rules: {
            "eslint-plugin-import/no-unresolved": "off",
            "@typescript-eslint/no-non-null-assertion": "off",
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-var-requires": "off",
            "@typescript-eslint/no-namespace": "off",
            "@typescript-eslint/no-unused-vars": "off",
            "@typescript-eslint/no-inferrable-types": "off",
            "@typescript-eslint/no-empty-function": "off",
            "@typescript-eslint/no-empty-interface": "off",
            "@typescript-eslint/ban-ts-comment": "off",
            "@typescript-eslint/no-non-null-asserted-optional-chain": "off",
            "@typescript-eslint/no-unnecessary-type-constraint": "off",
            "import/no-unresolved": "off",
            "no-inner-declarations": "off",
            "prefer-const": "off",
            "no-constant-condition": "off",
            "no-var": "off",
            "no-empty": "off",
            "no-empty-function": "off",
            "no-unused-vars": "off",
            "no-control-regex": "off",
        },
        linterOptions: {
            reportUnusedDisableDirectives: "off",
        },
        ignores: ignoredFiles,
    },
    {
        name: "dev/src",
        files: ["src/**"],
        languageOptions: {
            parserOptions: {
                projectService: true,
            },
        },
    },
    {
        name: "dev/src-cts",
        files: ["src/**/*.cts"],
        rules: {
            "@typescript-eslint/no-require-imports": "off",
        },
    }
);
