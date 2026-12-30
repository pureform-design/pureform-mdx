import { createConfig } from "@pureform-mdx/vite-config/library";
import { pureformScanner } from "@pureform/bundler/vite";

import packageJson from "./package.json" with { type: "json" };

export default createConfig({
    package: packageJson,
    overrides: {
        plugins: [pureformScanner({ exclude: ["src/tokens.ts"] })],
        // Preserve JSX so the host app's @solidjs/vite-plugin compiles it for DOM or SSR.
        oxc: false,
        build: {
            rolldownOptions: {
                transform: { jsx: "preserve" },
                output: { chunkFileNames: "[name]-[hash].jsx" },
            },
            minify: false,
            lib: {
                entry: {
                    index: "src/index.ts",
                    provider: "src/provider.tsx",
                    "docs/index": "src/docs/index.ts",
                },
                formats: ["es"],
                fileName: (_format, entryName) => `${entryName || "index"}.jsx`,
            },
        },
    },
});
