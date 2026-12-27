import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import mdx, { type Options as MdxRollupOptions } from "@mdx-js/rollup";
import { parseCodeMeta } from "@pureform-mdx/core";
import {
    mdxToMarkdown,
    type MdxDowngradeOptions,
} from "@pureform-mdx/core/markdown";
import {
    rehypeAlerts,
    rehypeCodeMeta,
    rehypeCodeTabs,
    rehypeDetailsAccordion,
    rehypeHeadingSlugs,
    rehypeMdxToc,
    rehypeRelativeLinks,
    rehypeSolidClassName,
    type RehypeHeadingSlugsOptions,
    type RehypeMdxTocOptions,
    type RehypeRelativeLinksOptions,
} from "@pureform-mdx/core/rehype";
import type { Element, Root } from "hast";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";
import type { PluggableList } from "unified";
import type { Plugin, PluginOption, ResolvedConfig } from "vite";

export type PureformMdxFramework = "solid" | "react";
export type PureformMdxFrameworkOption = PureformMdxFramework | "auto";

export interface SyntaxHighlightingOptions {
    /** Shiki theme names for light and dark schemes. Defaults to `github-light` / `github-dark`. */
    readonly themes?:
        | {
              readonly light: string;
              readonly dark: string;
          }
        | undefined;
    /** Extra options forwarded directly to `@shikijs/rehype`. */
    readonly rehypeShikiOptions?: Record<string, unknown> | undefined;
}

export interface EmittedMarkdownPage {
    /** Emitted `.md` slug without leading slash or `.md` extension. */
    readonly slug: string;
    /** Source `.mdx` file path. */
    readonly id: string;
    /** Extracted YAML frontmatter. */
    readonly frontmatter: Record<string, unknown>;
    /** Progressively downgraded plain GFM Markdown content. */
    readonly markdown: string;
}

export interface EmitMarkdownOptions extends MdxDowngradeOptions {
    /** Derive the emitted `.md` slug (without `.md`) from the source `.mdx` file path. Defaults to basename without extension. */
    readonly slugFromId?: ((id: string) => string) | undefined;
    /** Optional hook invoked at bundle time with all downgraded pages so a host or higher-level framework can feed its own index (e.g. `llms.txt`). */
    readonly onPages?:
        | ((pages: readonly EmittedMarkdownPage[]) => void)
        | undefined;
}

export interface PureformMdxOptions {
    /**
     * Target UI framework binding (`@pureform-mdx/solid` or `@pureform-mdx/react`).
     * Defaults to `"auto"`, which detects Solid or React from Vite's registered
     * plugins and the project's `package.json`.
     */
    readonly framework?: PureformMdxFrameworkOption | undefined;
    /** Override the `providerImportSource` injected into compiled `.mdx` files. */
    readonly providerImportSource?: string | undefined;
    /** Enable GitHub Flavored Markdown (tables, task lists, strikethrough, autolinks). Defaults to `true`. */
    readonly gfm?: boolean | undefined;
    /**
     * Parse YAML frontmatter and export it from `.mdx` modules.
     * Pass `false` to disable, or `{ name: "meta" }` to customize the export name (defaults to `"frontmatter"`).
     */
    readonly frontmatter?: boolean | { readonly name?: string } | undefined;
    /** Generate unique heading IDs (`rehypeHeadingSlugs`). Defaults to `true`. */
    readonly headingSlugs?: boolean | RehypeHeadingSlugsOptions | undefined;
    /** Export a compile-time Table of Contents (`export const toc = [...]`). Defaults to `true`. */
    readonly toc?: boolean | RehypeMdxTocOptions | undefined;
    /** Transform GitHub-style blockquote alerts (`> [!NOTE]`, `> [!TIP]`, etc.) into pureform `Callout`s. Defaults to `true`. */
    readonly alerts?: boolean | undefined;
    /** Group consecutive fenced code blocks with `tab="..."` meta into `<MdxTabs>`. Defaults to `true`. */
    readonly codeTabs?: boolean | undefined;
    /** Upgrade GFM `<details><summary>...</summary>...</details>` elements into `<MdxAccordion>`. Defaults to `true`. */
    readonly detailsAccordion?: boolean | undefined;
    /** Strip `.md`/`.mdx` extensions from relative links (`./guide.mdx#top` -> `./guide#top`). Defaults to `true`. */
    readonly relativeLinks?: boolean | RehypeRelativeLinksOptions | undefined;
    /** Lift fenced code block language, title, and raw code onto `<pre>` (`rehypeCodeMeta`). Defaults to `true`. */
    readonly codeMeta?: boolean | undefined;
    /**
     * Enable dual light/dark syntax highlighting via `@shikijs/rehype` (optional peer dependency).
     * Defaults to `false`.
     */
    readonly syntaxHighlighting?:
        | boolean
        | SyntaxHighlightingOptions
        | undefined;
    /**
     * Emit progressively downgraded plain `.md` files into the Vite build output.
     * Note: `import md from "./page.mdx?md"` is always available regardless of this option.
     */
    readonly emitMarkdown?: boolean | EmitMarkdownOptions | undefined;
    /** Additional remark plugins appended after the built-in ones. */
    readonly remarkPlugins?: PluggableList | undefined;
    /** Additional rehype plugins appended after the built-in ones. */
    readonly rehypePlugins?: PluggableList | undefined;
    /** Additional `@mdx-js/rollup` options merged into the final compiler config. */
    readonly mdxOptions?:
        | Omit<
              MdxRollupOptions,
              "remarkPlugins" | "rehypePlugins" | "providerImportSource"
          >
        | undefined;
}

const DEFAULT_PROVIDER_SOURCE: Record<PureformMdxFramework, string> = {
    solid: "@pureform-mdx/solid-web/provider",
    react: "@pureform-mdx/react-web/provider",
};

export interface DetectFrameworkContext {
    readonly root?: string | undefined;
    readonly plugins?: readonly PluginOption[] | undefined;
}

function collectPluginNames(plugins: readonly PluginOption[]): string[] {
    const names: string[] = [];
    for (const item of plugins) {
        if (!item || typeof item === "boolean") continue;
        if (Array.isArray(item)) {
            names.push(...collectPluginNames(item));
        } else if (typeof item === "object" && "name" in item && item.name) {
            names.push(item.name.toLowerCase());
        }
    }
    return names;
}

function detectFromPlugins(
    plugins: readonly PluginOption[] | undefined,
): PureformMdxFramework | undefined {
    if (!plugins || plugins.length === 0) return undefined;
    const names = collectPluginNames(plugins);
    const hasSolid = names.some(
        (name) =>
            name === "solid" ||
            name.startsWith("solid:") ||
            name.includes("solid-plugin") ||
            name.includes("vite-plugin-solid"),
    );
    const hasReact = names.some(
        (name) =>
            name.startsWith("vite:react") ||
            name === "react" ||
            name.includes("plugin-react"),
    );
    if (hasSolid && !hasReact) return "solid";
    if (hasReact && !hasSolid) return "react";
    return undefined;
}

function detectFromPackageJson(root: string): PureformMdxFramework | undefined {
    const pkgPath = join(root, "package.json");
    if (!existsSync(pkgPath)) return undefined;
    try {
        const pkg = JSON.parse(readFileSync(pkgPath, "utf8")) as {
            dependencies?: Record<string, string>;
            devDependencies?: Record<string, string>;
            peerDependencies?: Record<string, string>;
        };
        const deps = new Set([
            ...Object.keys(pkg.dependencies ?? {}),
            ...Object.keys(pkg.devDependencies ?? {}),
            ...Object.keys(pkg.peerDependencies ?? {}),
        ]);
        const hasSolid =
            deps.has("@pureform-mdx/solid") ||
            deps.has("@pureform-mdx/solid-web") ||
            deps.has("@pureform/solid") ||
            deps.has("@pureform/solid-web") ||
            deps.has("solid-js");
        const hasReact =
            deps.has("@pureform-mdx/react") ||
            deps.has("@pureform-mdx/react-web") ||
            deps.has("@pureform/react") ||
            deps.has("@pureform/react-web") ||
            deps.has("react");
        if (hasSolid && !hasReact) return "solid";
        if (hasReact && !hasSolid) return "react";
    } catch {
        // Ignore unreadable package.json
    }
    return undefined;
}

/**
 * Detects whether the host project uses Solid or React by inspecting Vite's
 * plugin list first and falling back to `package.json` dependencies.
 */
export function detectFramework(
    context: DetectFrameworkContext = {},
): PureformMdxFramework {
    const fromPlugins = detectFromPlugins(context.plugins);
    if (fromPlugins) return fromPlugins;

    const fromPkg = detectFromPackageJson(context.root ?? process.cwd());
    if (fromPkg) return fromPkg;

    throw new Error(
        'pureformMdx: could not auto-detect framework ("solid" or "react") from Vite plugins or package.json. Pass `pureformMdx({ framework: "solid" })` or `pureformMdx({ framework: "react" })` explicitly.',
    );
}

/**
 * Lazy rehype wrapper around optional `@shikijs/rehype` that applies dual
 * light/dark themes and preserves `rehypeCodeMeta` attributes (`data-title`,
 * `data-language`, `data-code`, `data-line-numbers`, and `data-highlighted` lines).
 */
function createLazyShikiPlugin(
    highlightingOption: true | SyntaxHighlightingOptions,
) {
    const opts =
        typeof highlightingOption === "object" ? highlightingOption : {};
    const themes = opts.themes ?? {
        light: "github-light",
        dark: "github-dark",
    };

    let cachedTransformer:
        | ((tree: Root, file: unknown) => Promise<void> | void)
        | undefined;

    return function rehypePureformShiki() {
        return async (tree: Root, file: unknown) => {
            if (!cachedTransformer) {
                let rehypeShikiModule: {
                    default: (
                        options: Record<string, unknown>,
                    ) => (tree: Root, file: unknown) => Promise<void> | void;
                };
                try {
                    rehypeShikiModule =
                        (await import("@shikijs/rehype")) as unknown as typeof rehypeShikiModule;
                } catch {
                    throw new Error(
                        "pureformMdx: `syntaxHighlighting: true` requires `@shikijs/rehype` to be installed in your project (`bun add -d @shikijs/rehype`).",
                    );
                }
                const metaTransformer = {
                    name: "pureform-mdx:code-meta",
                    pre(
                        this: {
                            source: string;
                            options: {
                                lang?: string;
                                meta?: { __raw?: string };
                            };
                        },
                        node: Element,
                    ) {
                        const parsed = parseCodeMeta(
                            this.options.meta?.__raw,
                            this.options.lang,
                        );
                        node.properties ??= {};
                        if (parsed.language) {
                            node.properties["data-language"] = parsed.language;
                        }
                        if (parsed.title) {
                            node.properties["data-title"] = parsed.title;
                        }
                        if (parsed.tab) {
                            node.properties["data-tab"] = parsed.tab;
                        }
                        if (
                            parsed.highlightLines &&
                            parsed.highlightLines.length > 0
                        ) {
                            node.properties["data-highlight-lines"] =
                                parsed.highlightLines.join(",");
                        }
                        if (parsed.showLineNumbers) {
                            node.properties["data-line-numbers"] = "";
                        }
                        if (this.source) {
                            node.properties["data-code"] = this.source.replace(
                                /\n$/,
                                "",
                            );
                        }
                    },
                    line(
                        this: {
                            options: { meta?: { __raw?: string } };
                        },
                        node: Element,
                        lineNumber: number,
                    ) {
                        const parsed = parseCodeMeta(this.options.meta?.__raw);
                        if (parsed.highlightLines?.includes(lineNumber)) {
                            node.properties ??= {};
                            node.properties["data-highlighted"] = "";
                        }
                    },
                };

                const existingTransformers = Array.isArray(
                    opts.rehypeShikiOptions?.transformers,
                )
                    ? (opts.rehypeShikiOptions.transformers as unknown[])
                    : [];

                cachedTransformer = rehypeShikiModule.default({
                    themes,
                    defaultColor: false,
                    ...opts.rehypeShikiOptions,
                    transformers: [metaTransformer, ...existingTransformers],
                });
            }
            await cachedTransformer(tree, file);
        };
    };
}

/**
 * Builds the `@mdx-js/rollup` options for a pureform MDX site.
 */
export function createMdxRollupOptions(
    options: PureformMdxOptions = {},
    context: DetectFrameworkContext = {},
): MdxRollupOptions {
    const framework: PureformMdxFramework =
        !options.framework || options.framework === "auto"
            ? detectFramework(context)
            : options.framework;

    const {
        providerImportSource = DEFAULT_PROVIDER_SOURCE[framework],
        gfm = true,
        frontmatter = true,
        headingSlugs = true,
        toc = true,
        alerts = true,
        codeTabs = true,
        detailsAccordion = true,
        relativeLinks = true,
        codeMeta = true,
        syntaxHighlighting = false,
        remarkPlugins: extraRemarkPlugins = [],
        rehypePlugins: extraRehypePlugins = [],
        mdxOptions = {},
    } = options;

    const remarkPlugins: PluggableList = [];
    if (gfm) {
        remarkPlugins.push(remarkGfm);
    }
    if (frontmatter !== false) {
        const name =
            typeof frontmatter === "object" && frontmatter.name
                ? frontmatter.name
                : "frontmatter";
        remarkPlugins.push(remarkFrontmatter, [remarkMdxFrontmatter, { name }]);
    }
    remarkPlugins.push(...extraRemarkPlugins);

    const rehypePlugins: PluggableList = [];
    if (headingSlugs !== false) {
        rehypePlugins.push(
            typeof headingSlugs === "object"
                ? [rehypeHeadingSlugs, headingSlugs]
                : rehypeHeadingSlugs,
        );
    }
    if (toc !== false) {
        rehypePlugins.push(
            typeof toc === "object" ? [rehypeMdxToc, toc] : rehypeMdxToc,
        );
    }
    if (alerts) {
        rehypePlugins.push(rehypeAlerts);
    }
    if (relativeLinks !== false) {
        rehypePlugins.push(
            typeof relativeLinks === "object"
                ? [rehypeRelativeLinks, relativeLinks]
                : rehypeRelativeLinks,
        );
    }
    if (syntaxHighlighting) {
        rehypePlugins.push(createLazyShikiPlugin(syntaxHighlighting));
    } else if (codeMeta) {
        rehypePlugins.push(rehypeCodeMeta);
    }
    if (codeTabs) {
        rehypePlugins.push(rehypeCodeTabs);
    }
    if (detailsAccordion) {
        rehypePlugins.push(rehypeDetailsAccordion);
    }
    if (framework === "solid") {
        rehypePlugins.push(...extraRehypePlugins, rehypeSolidClassName);
    } else {
        rehypePlugins.push(...extraRehypePlugins);
    }

    return {
        jsx: framework === "solid",
        ...(framework === "solid"
            ? { elementAttributeNameCase: "html" as const }
            : {}),
        ...mdxOptions,
        providerImportSource,
        remarkPlugins,
        rehypePlugins,
    };
}

/**
 * Turnkey Vite plugin preset for pureform MDX docs sites.
 *
 * Defaults to `framework: "auto"`, detecting Solid or React from Vite's plugin
 * list or the project's `package.json`. Register this before `@solidjs/vite-plugin`
 * (with `extensions: [[".mdx", { typescript: false }]]`) or `@vitejs/plugin-react`.
 */
const MDX_QUERY_MD_RE = /\.mdx\?(?:.*&)?md(?:&|$)/;

export function pureformMdx(options: PureformMdxOptions = {}): Plugin {
    const emitMdConfig: EmitMarkdownOptions | undefined =
        options.emitMarkdown === true
            ? {}
            : typeof options.emitMarkdown === "object"
              ? options.emitMarkdown
              : undefined;
    const collectedPages = new Map<string, EmittedMarkdownPage>();

    const recordMarkdown = (code: string, id: string) => {
        if (!emitMdConfig || !id.endsWith(".mdx")) return;
        const cleanId = id.split("?")[0] ?? id;
        const slug = emitMdConfig.slugFromId
            ? emitMdConfig.slugFromId(cleanId)
            : basename(cleanId, ".mdx");
        const { markdown, frontmatter } = mdxToMarkdown(code, emitMdConfig);
        collectedPages.set(slug, { slug, id: cleanId, frontmatter, markdown });
    };

    const emitBundleMarkdown = (
        emitFile: (file: {
            type: "asset";
            fileName: string;
            source: string;
        }) => void,
    ) => {
        if (!emitMdConfig || collectedPages.size === 0) return;
        const pages = [...collectedPages.values()].sort((a, b) =>
            a.slug.localeCompare(b.slug),
        );
        for (const page of pages) {
            emitFile({
                type: "asset",
                fileName: `${page.slug.replace(/^\/+/, "")}.md`,
                source: page.markdown,
            });
        }
        emitMdConfig.onPages?.(pages);
    };

    let inner: Plugin | undefined =
        options.framework && options.framework !== "auto"
            ? (mdx(createMdxRollupOptions(options)) as unknown as Plugin)
            : undefined;

    const ensureInner = (context?: DetectFrameworkContext): Plugin => {
        if (!inner) {
            inner = mdx(
                createMdxRollupOptions(options, context),
            ) as unknown as Plugin;
        }
        return inner;
    };

    return {
        name: "@pureform-mdx/vite",
        enforce: "pre",
        configResolved(config: ResolvedConfig) {
            ensureInner({ root: config.root, plugins: config.plugins });
        },
        buildStart() {
            collectedPages.clear();
        },
        async resolveId(source, importer, resolveOptions) {
            const attrType = resolveOptions.attributes?.type;
            if (
                (attrType === "markdown" || attrType === "md") &&
                source.endsWith(".mdx")
            ) {
                const resolved = await this.resolve(source, importer, {
                    skipSelf: true,
                });
                const id = resolved?.id ?? source;
                return `${id.split("?")[0]}?md`;
            }
            return null;
        },
        load(id) {
            if (!MDX_QUERY_MD_RE.test(id)) return null;
            const filePath = id.split("?")[0] ?? id;
            if (!existsSync(filePath)) return null;
            const source = readFileSync(filePath, "utf8");
            const { markdown, frontmatter } = mdxToMarkdown(
                source,
                emitMdConfig,
            );
            return `export default ${JSON.stringify(markdown)};\nexport const frontmatter = ${JSON.stringify(frontmatter)};\n`;
        },
        transform(code, id, transformOptions) {
            if (MDX_QUERY_MD_RE.test(id)) {
                const { markdown, frontmatter } = mdxToMarkdown(
                    code,
                    emitMdConfig,
                );
                return {
                    code: `export default ${JSON.stringify(markdown)};\nexport const frontmatter = ${JSON.stringify(frontmatter)};\n`,
                    map: null,
                };
            }
            recordMarkdown(code, id);
            const plugin = ensureInner();
            const hook = plugin.transform;
            const fn = typeof hook === "function" ? hook : hook?.handler;
            return fn?.call(this, code, id, transformOptions);
        },
        generateBundle() {
            emitBundleMarkdown((file) => this.emitFile(file));
        },
    };
}
