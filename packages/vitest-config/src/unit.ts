import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, parse } from "node:path";

import type { Plugin } from "vite";
import { defineProject, mergeConfig } from "vitest/config";

import { coverage } from "./coverage.ts";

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

// Published @pureform/*@0.1.0-rc.1 packages declare `"development": "./src/..."` in
// `exports` without shipping `src/` in the npm tarball. Resolve `@pureform/*` to
// their `default` export target in `dist/` when `src/` does not exist on disk.
const resolvePublishedPureform = (): Plugin => ({
    name: "pureform-mdx:resolve-published-pureform",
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

export default mergeConfig(
    defineProject({
        plugins: [resolvePublishedPureform()],
        test: {
            testTimeout: 1000,
            server: {
                deps: {
                    inline: [/@pureform\//],
                },
            },
            include: ["./src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],
            exclude: [
                "./src/**/__tests__/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
                "./src/**/*.component.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}",
            ],
            // Check the type assertions (expectTypeOf, @ts-expect-error) in the same specs,
            // which the runtime run passes regardless, and type errors in the sources they load.
            typecheck: {
                enabled: true,
                include: ["./src/**/*.{test,spec}.{ts,mts,cts,tsx}"],
                exclude: [
                    "**/node_modules/**",
                    "./src/**/*.component.{test,spec}.{ts,mts,cts,tsx}",
                ],
            },
        },
    }),
    { test: { coverage } },
);
