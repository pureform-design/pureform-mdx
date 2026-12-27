# Tooling

> **Keeping this up to date:** This file describes the tools and generators available in this repository today. Update it in the same PR when you add, remove, or change a tool, task, or generator.

## Toolchain

- **Bun (`bun@1.4.4`)**: Package manager, workspace catalog (`package.json#catalog`), and script runner (`bun install`, `bun run <script>`).
- **Node (`node`)**: Runtime for Vite/Vitest and Hatsu CLI (`node "$(realpath node_modules/.bin/hatsu)"`).
- **TypeScript (`typescript@7.1.0-beta`)**: Type-checking via `@pureform-mdx/tsconfig` presets (`base.json`, `node.json`, `types.json`).

## Quality tools

- **Oxlint (`oxlint` + `oxlint-tsgolint`)**: Type-aware linter configured in `oxlint.config.ts` and `@pureform-mdx/oxlint-config` (with Solid and React package-level configs). Run via `omni run check:lint` or `bun x oxlint <paths>`.
- **Oxfmt (`oxfmt`)**: Formatter configured in `oxfmt.config.ts` and `@pureform-mdx/oxfmt-config`. Run `bun run format` or `bun run format:check`. Note: `**/*.mdx` is ignored so JSX-embedded code fences are not reformatted.
- **Vitest (`vitest@5.1.2`)**: Unit/component test runner with `typecheck` enabled, configured via `@pureform-mdx/vitest-config/unit` (using `jsdom` for `@pureform-mdx/solid` and `@pureform-mdx/react`).

## Task runner, generators, and dev tools

- **Omni (`omni`)**: Monorepo task runner, projection manager, and scaffolding engine configured in `workspace.omni.yaml` and `omni/presets/*.omni.yaml`.
    - Key tasks: `omni run build`, `omni run test`, `omni run check:lint`.
    - Projections: `omni projection sync` materializes `skills`, `swe-docs` (`docs/guidelines/`), and `swe-skills` (`.agents/skills/`). `omni ignore sync` keeps the managed block in `.gitignore` current. Projected files must not be hand-edited.
    - **`ts-package` generator** (`omni/generators/ts-package/generator.omni.yaml`): Scaffolds new workspace packages (`package.json`, `project.omni.yaml`, `tsconfig*.json`, `vite.config.ts`, `vitest.config.unit.ts`, `src/`) and registers release groups into `hatsu.config.ts` via `@anchor:new-*` comments.
- **Vite (`vite@8.4.4` + `rolldown`)**: Library bundler configured via `@pureform-mdx/vite-config/library` (`unplugin-dts` emits `.d.ts` files into `dist/`, which is git-ignored).
- **Hatsu + `git-cliff`** (`hatsu.config.ts`, `hatsu.config.lock.json`, `cliff.toml`): Release orchestration and changelog generation.
    - Install commit hook: `bun run hooks:install`.
    - After editing `hatsu.config.ts`: run `HATSU="$(realpath node_modules/.bin/hatsu)" && node "$HATSU" config resolve && node "$HATSU" config sync && node "$HATSU" config check`.
- **`@pureform/bundler/vite`** (`apps/demo/vite.config.ts`, `apps/demo/pureform.config.ts`, `apps/docs/vite.config.ts`, `apps/docs/pureform.config.ts`): Generates `.pureform/` (CSS + style registry; Panda adapter output in `apps/docs` paired with `styled-system/` via `panda codegen`) automatically during `vite dev` / `vite build`. Output is git-ignored and must not be hand-edited.

## Confirmed machine CLIs

- `git` — Version control.
- `gh` — GitHub CLI (PRs, issues, repo operations).
- `omni` — Workspace task runner, generators, and projections.
- `launchpad` — Static demo deployment CLI (`launchpad --profile default ...` for `apps/demo/dist`).
