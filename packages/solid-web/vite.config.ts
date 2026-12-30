import { createConfig } from "@pureform-mdx/vite-config/library";
import { pureformScanner } from "@pureform/bundler/vite";
import type { Plugin } from "vite";

import packageJson from "./package.json" with { type: "json" };

const declarationsBesideEntries = (): Plugin => ({
    name: "pureform-mdx:declarations-beside-entries",
    generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
            if (chunk.type !== "chunk" || !chunk.isEntry) continue;
            const entry = chunk.fileName.replace(/\.jsx$/, "");
            if (
                entry === "index" ||
                entry === "provider" ||
                entry.endsWith("/index")
            ) {
                continue;
            }
            const name = entry.slice(entry.lastIndexOf("/") + 1);
            this.emitFile({
                type: "asset",
                fileName: `${entry}.d.ts`,
                source: `export * from "./${name}/index";\n`,
            });
        }
    },
});

export default createConfig({
    package: packageJson,
    overrides: {
        plugins: [
            declarationsBesideEntries(),
            pureformScanner({ exclude: ["src/tokens.ts"] }),
        ],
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
                    docs: "src/docs/index.ts",
                },
                formats: ["es"],
                fileName: (_format, entryName) => `${entryName || "index"}.jsx`,
            },
        },
    },
});
