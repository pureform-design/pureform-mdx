import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, parse } from "node:path";

import { pureformMdx } from "@pureform-mdx/vite";
import pureform from "@pureform/bundler/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig, type Plugin } from "vite";

function findPackageDir(pkgName: string, startDir: string): string | undefined {
    let dir = startDir;
    const { root } = parse(dir);
    while (true) {
        const candidate = join(dir, "node_modules", pkgName);
        if (existsSync(join(candidate, "package.json"))) return candidate;
        if (dir === root) return undefined;
        dir = dirname(dir);
    }
}

// Published @pureform/*@0.1.0-rc.1 packages declare "development": "./src/..." in
// exports without shipping src/ in the tarball. Resolve them to dist/ in dev mode.
const resolvePublishedPureform = (): Plugin => ({
    name: "pureform-mdx-demo:resolve-published-pureform",
    enforce: "pre",
    resolveId(source, importer) {
        if (!source.startsWith("@pureform/")) return null;
        const parts = source.split("/");
        const pkgName = `${parts[0]}/${parts[1]}`;
        const subpath =
            parts.length > 2 ? `./${parts.slice(2).join("/")}` : ".";
        const startDir = importer
            ? dirname(existsSync(importer) ? realpathSync(importer) : importer)
            : process.cwd();
        const pkgDir = findPackageDir(pkgName, startDir);
        if (!pkgDir) return null;
        const pkg = JSON.parse(
            readFileSync(join(pkgDir, "package.json"), "utf8"),
        ) as { exports?: Record<string, unknown> };
        const exp = pkg.exports?.[subpath];
        const pickDefault = (entry: unknown): string | undefined => {
            if (typeof entry === "string") return entry;
            if (entry && typeof entry === "object") {
                const obj = entry as Record<string, unknown>;
                if (typeof obj.default === "string") return obj.default;
                return (
                    pickDefault(obj.solid) ??
                    pickDefault(obj.import) ??
                    pickDefault(obj.default)
                );
            }
            return undefined;
        };
        const target = pickDefault(exp);
        if (target) {
            const resolved = join(pkgDir, target);
            if (existsSync(resolved)) return realpathSync(resolved);
        }
        return null;
    },
});

export default defineConfig({
    plugins: [
        resolvePublishedPureform(),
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
