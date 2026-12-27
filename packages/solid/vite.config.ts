import { createConfig } from "@pureform-mdx/vite-config/library";

import packageJson from "./package.json" with { type: "json" };

export default createConfig({
    package: packageJson,
    overrides: {
        build: {
            lib: {
                entry: {
                    index: "src/index.ts",
                    provider: "src/provider.ts",
                },
                formats: ["es"],
                fileName: (_format, entryName) => `${entryName || "index"}.mjs`,
            },
        },
    },
});
