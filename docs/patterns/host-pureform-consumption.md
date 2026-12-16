# Host Pureform consumption

> **Keeping this up to date:** Update this file and `docs/patterns/README.md` in the same PR if how `@pureform-mdx/*` consumes Pureform changes.

- **Peer on host Pureform packages:** `@pureform-mdx/solid` and `@pureform-mdx/react` declare `@pureform/solid` / `@pureform/react`, `@pureform/styling`, and `@pureform/styling-web` as `peerDependencies` so rendered MDX elements always read the host app's `<PureformProvider registry={registry}>` context. Avoid bundling or duplicating Pureform state. Examples: `packages/solid/package.json`, `packages/react/package.json`.
- **Adapter-agnostic CSS tokens:** Resolve Pureform CSS custom properties dynamically via `tokenVar` from `@pureform/styling-web/theme-vars` using `usePureform().registry?.vars` so Panda, Tailwind, and plain CSS hosts all work identically. Examples: `packages/core/src/tokens.ts`, `packages/solid/src/tokens.ts`, `packages/react/src/tokens.ts`.
