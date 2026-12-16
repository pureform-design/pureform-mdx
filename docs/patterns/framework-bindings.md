# Framework bindings parity

> **Keeping this up to date:** Update this file and `docs/patterns/README.md` in the same PR if binding conventions change.

- **Mirrored API surface:** Every built-in MDX element renderer, provider (`./provider`), ambient MDX declaration (`./mdx`), and docs component (`./docs`) is implemented in parity across `@pureform-mdx/solid` and `@pureform-mdx/react`, sharing framework-agnostic types and helpers from `@pureform-mdx/core`. Examples: `packages/solid/src/index.ts`, `packages/react/src/index.ts`.
- **Solid 2 JSX preservation:** `@pureform-mdx/solid` builds with `oxc: false` and `transform: { jsx: "preserve" }` emitting `.jsx` files (with `jsxImportSource: "@solidjs/web"`) so the host app's `@solidjs/vite-plugin` compiles for DOM or SSR. Every HTML tag in `MDX_HTML_TAGS` is wrapped as a real Solid component. Examples: `packages/solid/vite.config.ts`, `packages/solid/src/components/index.ts`.
- **React 19 client modules:** `@pureform-mdx/react` starts client modules with `"use client"` and emits `.mjs` bundles. Examples: `packages/react/src/provider.tsx`, `packages/react/vite.config.ts`.
- **Section-aware table mapping:** Markdown `<table>` elements share a `TableSectionContext` across `thead`/`tbody`/`tfoot` so `tr` and `td` dispatch to the matching Pureform `Table.HeaderRow`, `Table.Row`, `Table.FooterRow`, `Table.Cell`, and `Table.FooterCell` compound parts. Examples: `packages/solid/src/components/table.tsx`, `packages/react/src/components/table.tsx`.
