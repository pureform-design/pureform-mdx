import { createConfig } from "@pureform-mdx/vite-config/library";

import packageJson from "./package.json" with { type: "json" };

export default createConfig({
    package: packageJson,
    overrides: {
        build: {
            rolldownOptions: {
                onLog(level, log, handler) {
                    if (log.code === "MODULE_LEVEL_DIRECTIVE") return;
                    handler(level, log);
                },
            },
            lib: {
                entry: {
                    index: "src/index.ts",
                    provider: "src/provider.tsx",
                    docs: "src/docs/index.ts",
                },
                formats: ["es"],
                fileName: (_format, entryName) => `${entryName || "index"}.mjs`,
            },
        },
    },
});
