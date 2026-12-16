# Patterns

> **Keeping this up to date:** These files record established approaches used across this repository. When a pattern changes, update its example paths and this index in the same PR.

- [Host Pureform consumption](host-pureform-consumption.md) — Peer dependencies on `@pureform/*` and adapter-agnostic CSS token resolution via `tokenVar`.
- [Framework bindings parity](framework-bindings.md) — Mirrored Solid 2 (`.jsx` preserved) and React 19 (`"use client"`, `.mjs`) packages.
- [Rehype and Markdown pipeline](rehype-and-markdown-pipeline.md) — Compile-time MDX rehype transforms, pure-GFM upgrades, and extensible MDAST downgrade handlers.
- [Package exports](package-exports.md) — Direct `dist/` exports without `"development"` nesting for `bun pm pack` and external Vite/Vitest consumers.
