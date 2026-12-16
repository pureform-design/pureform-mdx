# Rehype and Markdown pipeline

> **Keeping this up to date:** Update this file and `docs/patterns/README.md` in the same PR if the MDX transform or Markdown downgrade pipeline changes.

- **Rehype transforms in `@pureform-mdx/core/rehype`, wired in `@pureform-mdx/vite`:** Compile-time transforms (`rehypeHeadingSlugs`, `rehypeMdxToc`, `rehypeAlerts`, `rehypeRelativeLinks`, `rehypeCodeMeta`, `rehypeCodeTabs`, `rehypeDetailsAccordion`, `rehypeSolidClassName`) live in `packages/core/src/rehype/` and are composed by `createMdxRollupOptions` / `pureformMdx` in `packages/vite/src/index.ts`.
- **Pure-GFM authoring first:** Prefer standard CommonMark/GFM syntax that upgrades automatically (`> [!NOTE]` alerts, `tab="..."` fenced code blocks, `<details><summary>` accordions) while keeping explicit JSX components available when needed. Examples: `apps/demo/src/content/getting-started.mdx`, `apps/demo/src/content/components.mdx`.
- **Extensible MDAST downgrade registry:** Progressive MDX → plain GFM Markdown conversion (`mdxToMarkdown`, `?md` query imports, `with { type: "markdown" }`) uses a composable `MdxDowngradeRegistry` (`defaultDowngradeHandlers` + `options.handlers` + `options.fallback`). Avoid hardcoded `if`/`switch` chains for component downgrades. Example: `packages/core/src/markdown/downgrade.ts`.
