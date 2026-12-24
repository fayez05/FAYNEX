import js from "@eslint/js";
import globals from "globals";

export default [
    { ignores: ["**/node_modules/", "test-results*/", "playwright-report/", "**/coverage/"] },

    js.configs.recommended,

    /* ==================== Website ==================== */
    {
        files: ["js/**/*.js"],
        languageOptions: {
            sourceType: "script",
            globals: globals.browser
        },
        rules: {
            // The files share functions through <script> tags, so ESLint
            // cannot see them. The browser tests catch missing functions.
            "no-undef": "off",
            // The website sets a safe first value before each try block
            "no-useless-assignment": "off",
            // The user sees a simple message, not the technical cause
            "preserve-caught-error": "off",
            "no-unused-vars": ["error", { vars: "local", args: "none", caughtErrors: "none" }]
        }
    },

    /* ==================== Tests ==================== */
    {
        files: ["tests/**", "*.mjs"],
        languageOptions: {
            globals: { ...globals.node, ...globals.browser }
        },
        rules: {
            // Playwright needs "{}" when a step uses no other steps
            "no-empty-pattern": "off"
        }
    },

    /* ==================== Server ==================== */
    {
        files: ["server/**/*.js"],
        languageOptions: {
            globals: globals.node
        },
        rules: {
            // Express needs all four parameters in an error handler
            "no-unused-vars": ["error", { args: "none" }]
        }
    }
];
