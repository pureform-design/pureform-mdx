# Package exports

> **Keeping this up to date:** Update this file and `docs/patterns/README.md` in the same PR if package export conventions change.

- **Direct `dist/` exports on published packages:** Point `package.json#exports` directly to `./dist/...` without `"development": "./src/..."` / `"default"` nesting. `bun pm pack` does not rewrite `exports` from `publishConfig.exports`, and `src/` is not shipped in published tarballs. Examples: `packages/core/package.json`, `packages/solid/package.json`, `omni/generators/ts-package/templates/package.json.tpl`.
- **Internal tooling packages:** Unbuilt private config packages (`@pureform-mdx/{tsconfig,vite-config,vitest-config,oxlint-config,oxfmt-config}`) remain `private: true` and export directly from `src/` or JSON files.
