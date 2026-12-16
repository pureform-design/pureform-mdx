import { pureformMdx } from "@pureform-mdx/vite";
import pureform from "@pureform/bundler/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        pureform({
            target: "css",
            options: { prefix: "pf", tokenPrefix: "pf" },
            prune: false,
        }),
        pureformMdx({
            syntaxHighlighting: true,
            emitMarkdown: true,
        }),
        solid({
            extensions: [[".mdx", { typescript: false }]],
        }),
    ],
    server: {
        port: 4173,
    },
});
