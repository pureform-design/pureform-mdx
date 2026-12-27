# pureform-mdx

Comprehensive MDX (`@mdx-js/rollup`) integration for [pureform](https://github.com/pureform-design/pureform) — rendering all built-in Markdown & GFM elements with your host app's pureform components and theme tokens, plus ready-to-use docs UI components for **Solid 2** and **React 19**.

A `bun` + `omni` monorepo structured identically to `pureform` (with `omni/presets`, `omni/generators/ts-package`, Hatsu release config, oxlint, and oxfmt).

## Packages

| Package                                                   | Description                                                                                                                                                                                          |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@pureform-mdx/core`](packages/core/README.md)           | Framework-agnostic MDX tag definitions, pureform CSS token resolver (`tokenVar`), link/slug & code meta parsers, and rehype plugins (`rehypeHeadingSlugs`, `rehypeCodeMeta`, `rehypeSolidClassName`) |
| [`@pureform-mdx/vite`](packages/vite/README.md)           | Turnkey Vite / `@mdx-js/rollup` plugin preset (`pureformMdx({ framework: "solid" \| "react" })`) with GFM, frontmatter, heading slugs, code metadata, and Solid HTML attribute normalization         |
| [`@pureform-mdx/solid`](packages/solid/README.md)         | Platform-agnostic Solid 2 `MDXProvider` & `useMDXComponents`                                                                                                                                         |
| [`@pureform-mdx/solid-web`](packages/solid-web/README.md) | Web Solid 2 integration: re-exports `@pureform-mdx/solid` plus pureform built-in element map (`createMdxComponents`, `mdxComponents`) and docs UI components (`./docs`)                              |
| [`@pureform-mdx/react`](packages/react/README.md)         | Platform-agnostic React 19 `MDXProvider` & `useMDXComponents`                                                                                                                                        |
| [`@pureform-mdx/react-web`](packages/react-web/README.md) | Web React 19 integration: re-exports `@pureform-mdx/react` plus pureform built-in element map (`createMdxComponents`, `mdxComponents`) and docs UI components (`./docs`)                             |

## How host consumption works

`@pureform-mdx/solid-web` and `@pureform-mdx/react-web` declare `@pureform/solid-web` / `@pureform/react-web`, `@pureform/styling`, and `@pureform/styling-web` as `peerDependencies`.

When your host app wraps its tree in `<PureformProvider registry={registry}>`, every MDX element and docs component automatically inherits:

- Your host's style registry (Panda CSS, Tailwind CSS, or plain CSS adapter)
- Active light/dark scheme, named themes, runtime themes, and token overrides
- Direction (`dir`), motion preferences, indication, component defaults, and `slotProps`

## Built-in MDX element mapping

| Markdown / HTML                                      | Pureform component / styling                                                                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `h1`–`h6`                                            | `Text` (`displaySmall` → `titleSmall`) + optional `#` anchor links                                                                                                  |
| `p`, `small`                                         | `Text` (`bodyLarge`, `bodySmall`)                                                                                                                                   |
| `hr`                                                 | `Separator`                                                                                                                                                         |
| `img`                                                | `Media`                                                                                                                                                             |
| `table`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td` | `Table.Root`, `Table.Header`, `Table.Body`, `Table.Footer`, `Table.HeaderRow`, `Table.Row`, `Table.FooterRow`, `Table.HeaderCell`, `Table.Cell`, `Table.FooterCell` |
| `input[type="checkbox"]` (GFM task lists)            | `Checkbox`                                                                                                                                                          |
| `pre`, `code`                                        | Token-styled code block with language/title header + `CopyButton`                                                                                                   |
| `a`                                                  | External link handling + optional SPA `linkComponent` (e.g. TanStack Router `Link`)                                                                                 |
| `blockquote`, `kbd`, `mark`, `del`, `ul`, `ol`, `li` | Styled dynamically via host `registry.vars.tokenPrefix` CSS custom properties                                                                                       |

## Quick start (Solid 2)

```ts
// vite.config.ts
import { pureformMdx } from "@pureform-mdx/vite";
import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [
        pureformMdx(), // framework defaults to "auto" (detects Solid from plugins / package.json)
        solid({ extensions: [[".mdx", { typescript: false }]] }),
    ],
});
```

```tsx
// DocsPage.tsx
import {
    MDXProvider,
    createMdxComponents,
    docsComponents,
} from "@pureform-mdx/solid-web";
import { PureformProvider } from "@pureform/solid-web";

import { registry } from "./.pureform";
import GettingStarted from "./content/getting-started.mdx";

const components = createMdxComponents({
    components: docsComponents,
});

export function DocsPage() {
    return (
        <PureformProvider registry={registry}>
            <MDXProvider components={components}>
                <GettingStarted />
            </MDXProvider>
        </PureformProvider>
    );
}
```

## Quick start (React 19)

```ts
// vite.config.ts
import { pureformMdx } from "@pureform-mdx/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [pureformMdx(), react()],
});
```

```tsx
// DocsPage.tsx
import {
    MDXProvider,
    createMdxComponents,
    docsComponents,
} from "@pureform-mdx/react-web";
import { PureformProvider } from "@pureform/react-web";

import { registry } from "./.pureform";
import GettingStarted from "./content/getting-started.mdx";

const components = createMdxComponents({
    components: docsComponents,
});

export function DocsPage() {
    return (
        <PureformProvider registry={registry}>
            <MDXProvider components={components}>
                <GettingStarted />
            </MDXProvider>
        </PureformProvider>
    );
}
```

## Documentation

User documentation lives in [`apps/docs`](apps/docs) (built with Pureform Docs). Run `bun run --cwd apps/docs dev` to browse locally, or read the Markdown sources in [`apps/docs/content/docs`](apps/docs/content/docs).

## Docs UI components

Both `@pureform-mdx/solid-web/docs` and `@pureform-mdx/react-web/docs` (also re-exported from the package root) export:

- `Callout` (`tone`: `"note" | "info" | "tip" | "warning" | "danger"`, built on `Card` + `Text`)
- `CodeBlock` (standalone code block with pureform `CopyButton`)
- `Steps` & `Step` (vertical numbered multi-step guide list)
- `CardGroup` & `DocCard` (responsive grid + navigation cards built on `Card`)
- `MdxTabs` & `MdxTab`, `MdxAccordion` & `MdxAccordionItem`, `MdxStepper` & `MdxStepperStep` (ergonomic JSX wrappers backed by pureform compound primitives)
- Re-exported pureform primitives ready for MDX: `Tabs`, `Accordion`, `Stepper`, `Badge`, `Chip`

## Development

```sh
bun install
omni run build
omni run test
bun run format
```
