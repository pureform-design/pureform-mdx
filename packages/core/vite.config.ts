import { createConfig } from "@pureform-mdx/vite-config/library";
import { pureformScanner } from "@pureform/bundler/vite";

import packageJson from "./package.json" with { type: "json" };

export default createConfig({
    package: packageJson,
    overrides: {
        plugins: [pureformScanner()],
        build: {
            lib: {
                entry: {
                    index: "src/index.ts",
                    rehype: "src/rehype/index.ts",
                    markdown: "src/markdown/index.ts",
                },
                formats: ["es"],
                fileName: (_format, entryName) => `${entryName || "index"}.mjs`,
            },
        },
    },
});
