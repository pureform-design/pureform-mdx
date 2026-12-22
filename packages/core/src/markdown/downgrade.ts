import type { CalloutTone } from "../types";

export interface MdastNode {
    type: string;
    name?: string | null;
    value?: string;
    url?: string;
    lang?: string | null;
    meta?: string | null;
    depth?: number;
    ordered?: boolean;
    spread?: boolean;
    attributes?: readonly JsxAttr[];
    children?: MdastNode[];
}

export interface JsxAttr {
    type: string;
    name?: string;
    value?:
        | string
        | null
        | {
              type: string;
              value?: string;
              data?: { estree?: unknown };
          };
}

/** Helpers passed to every component downgrade handler. */
export interface MdxDowngradeContext {
    /** Recursively downgrade child MDAST nodes. */
    readonly transformChildren: (
        children: readonly MdastNode[] | undefined,
    ) => MdastNode[];
    /** Ensure a list of nodes contains only block/flow nodes (wrapping inline runs in paragraphs). */
    readonly ensureFlow: (nodes: MdastNode[]) => MdastNode[];
    /** Read a string, quoted literal, or template-literal JSX attribute value. */
    readonly getAttr: (node: MdastNode, name: string) => string | undefined;
    /** Read a numeric JSX attribute value. */
    readonly getNumberAttr: (
        node: MdastNode,
        name: string,
    ) => number | undefined;
    /** Read an `items={[...]}` array attribute into string labels. */
    readonly getItemsAttr: (node: MdastNode) => string[];
    /** Find direct JSX children matching `tagName`, unwrapping intermediate `<paragraph>` wrappers. */
    readonly findChildren: (node: MdastNode, tagName: string) => MdastNode[];
    /** Extract concatenated plain text from inline children. */
    readonly text: (nodes: readonly MdastNode[] | undefined) => string;
    /** Normalize an `href` according to `rewriteLinksToMd`. */
    readonly rewriteHref: (href: string) => string;
}

/** Transforms a single JSX element node into zero or more standard MDAST nodes. */
export type MdxDowngradeHandler = (
    node: MdastNode,
    ctx: MdxDowngradeContext,
) => MdastNode[];

/** Map of JSX component/tag names to their plain-Markdown downgrade handlers. */
export type MdxDowngradeRegistry = Readonly<
    Record<string, MdxDowngradeHandler>
>;

/** Custom link rewriter for plain-Markdown output. Receives `defaultRewrite` (`toMdHref`) for optional delegation. */
export type MdxHrefRewriter = (
    href: string,
    defaultRewrite: (href: string) => string,
) => string;

export interface MdxDowngradeOptions {
    /** Custom or override JSX component downgrade handlers merged on top of `defaultDowngradeHandlers`. */
    readonly handlers?: MdxDowngradeRegistry | undefined;
    /** Fallback handler for unregistered JSX elements. Defaults to unwrapping children. */
    readonly fallback?: MdxDowngradeHandler | undefined;
    /**
     * Rewrite internal/relative doc links (`.mdx` and extensionless routes) to `.md`
     * for plain Markdown consumers. Pass `false` to disable, or a custom
     * `MdxHrefRewriter` function `(href, defaultRewrite) => string`. Defaults to `true`.
     */
    readonly rewriteLinksToMd?: boolean | MdxHrefRewriter | undefined;
    /** Keep YAML frontmatter at the top of the emitted Markdown. Defaults to `false`. */
    readonly keepFrontmatter?: boolean | undefined;
}

const TONE_TO_ALERT: Record<CalloutTone, string> = {
    note: "NOTE",
    info: "IMPORTANT",
    tip: "TIP",
    warning: "WARNING",
    danger: "CAUTION",
};

function getStringAttr(node: MdastNode, name: string): string | undefined {
    const attr = node.attributes?.find(
        (a) => a.type === "mdxJsxAttribute" && a.name === name,
    );
    if (!attr || attr.value == null) return undefined;
    if (typeof attr.value === "string") return attr.value;
    if (attr.value.type === "mdxJsxAttributeValueExpression") {
        const raw = attr.value.value?.trim();
        if (!raw) return undefined;
        if (
            (raw.startsWith('"') && raw.endsWith('"')) ||
            (raw.startsWith("'") && raw.endsWith("'"))
        ) {
            try {
                return JSON.parse(
                    raw.startsWith("'")
                        ? `"${raw.slice(1, -1).replace(/"/g, '\\"')}"`
                        : raw,
                ) as string;
            } catch {
                return raw.slice(1, -1);
            }
        }
        if (raw.startsWith("`") && raw.endsWith("`")) {
            return raw
                .slice(1, -1)
                .replace(/\\n/g, "\n")
                .replace(/\\t/g, "\t")
                .replace(/\\`/g, "`");
        }
    }
    return undefined;
}

function getNumberAttr(node: MdastNode, name: string): number | undefined {
    const attr = node.attributes?.find(
        (a) => a.type === "mdxJsxAttribute" && a.name === name,
    );
    if (!attr || attr.value == null) return undefined;
    if (typeof attr.value === "string") {
        const parsed = Number(attr.value);
        return Number.isFinite(parsed) ? parsed : undefined;
    }
    if (
        attr.value.type === "mdxJsxAttributeValueExpression" &&
        attr.value.value
    ) {
        const parsed = Number(attr.value.value.trim());
        return Number.isFinite(parsed) ? parsed : undefined;
    }
    return undefined;
}

function getItemsAttr(node: MdastNode): string[] {
    const attr = node.attributes?.find(
        (a) => a.type === "mdxJsxAttribute" && a.name === "items",
    );
    if (
        !attr?.value ||
        typeof attr.value === "string" ||
        attr.value.type !== "mdxJsxAttributeValueExpression" ||
        !attr.value.value
    ) {
        return [];
    }
    const raw = attr.value.value.trim();
    try {
        const normalized = raw
            .replace(/([{,]\s*)([a-zA-Z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
            .replace(/'/g, '"')
            .replace(/,\s*([}\]])/g, "$1");
        const parsed = JSON.parse(normalized) as unknown;
        if (Array.isArray(parsed)) {
            return parsed.map((item) => {
                if (typeof item === "string") return item;
                if (item && typeof item === "object") {
                    const obj = item as { label?: string; value?: string };
                    return obj.label ?? obj.value ?? "";
                }
                return "";
            });
        }
    } catch {
        return [...raw.matchAll(/["']([^"']+)["']/g)].map((m) => m[1] ?? "");
    }
    return [];
}

const SCHEME_OR_PROTOCOL_RE = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const FILE_EXT_RE = /[^.]\.[a-z][a-z0-9]*$/i;

/**
 * Rewrites an internal/relative documentation `href` to a `.md` path while
 * preserving query strings and hash fragments.
 *
 * - Leaves empty strings, `#anchor`-only / `?query`-only links, external/scheme
 *   URLs (`https:`, `mailto:`, `tel:`, `//`, etc.), root `/`, bare `.`/`..`,
 *   and non-Markdown file extensions (`.png`, `.json`, `.txt`, etc.) untouched.
 * - Rewrites `.mdx` → `.md` and leaves existing `.md` links untouched.
 * - Appends `.md` to extensionless internal/relative routes (stripping
 *   trailing slashes on non-root paths).
 */
export function toMdHref(href: string): string {
    if (!href || href.startsWith("#") || SCHEME_OR_PROTOCOL_RE.test(href)) {
        return href;
    }

    const suffixIdx = href.search(/[?#]/);
    const pathname = suffixIdx === -1 ? href : href.slice(0, suffixIdx);
    const suffix = suffixIdx === -1 ? "" : href.slice(suffixIdx);
    if (!pathname) return href;

    if (/\.mdx$/i.test(pathname)) {
        return `${pathname.slice(0, -4)}.md${suffix}`;
    }
    if (/\.md$/i.test(pathname)) {
        return href;
    }

    const trimmed = pathname.replace(/\/+$/, "");
    if (!trimmed || trimmed === "." || trimmed === "..") {
        return href;
    }

    const lastSegment = trimmed.slice(trimmed.lastIndexOf("/") + 1);
    if (
        !lastSegment ||
        lastSegment === "." ||
        lastSegment === ".." ||
        FILE_EXT_RE.test(lastSegment)
    ) {
        return href;
    }

    return `${trimmed}.md${suffix}`;
}

function isFlowNode(node: MdastNode): boolean {
    return (
        node.type === "paragraph" ||
        node.type === "heading" ||
        node.type === "blockquote" ||
        node.type === "list" ||
        node.type === "code" ||
        node.type === "thematicBreak" ||
        node.type === "table"
    );
}

function ensureFlowNodes(nodes: MdastNode[]): MdastNode[] {
    const out: MdastNode[] = [];
    let inlineBuf: MdastNode[] = [];
    const flush = () => {
        if (inlineBuf.length > 0) {
            out.push({ type: "paragraph", children: inlineBuf });
            inlineBuf = [];
        }
    };
    for (const node of nodes) {
        if (isFlowNode(node)) {
            flush();
            out.push(node);
        } else {
            inlineBuf.push(node);
        }
    }
    flush();
    return out;
}

function extractInlineText(nodes: readonly MdastNode[] | undefined): string {
    if (!nodes) return "";
    let out = "";
    for (const n of nodes) {
        if (typeof n.value === "string") out += n.value;
        else if (n.children) out += extractInlineText(n.children);
    }
    return out.trim();
}

function findJsxDescendants(
    nodes: readonly MdastNode[] | undefined,
    tagName: string,
): MdastNode[] {
    if (!nodes) return [];
    const found: MdastNode[] = [];
    for (const child of nodes) {
        if (
            (child.type === "mdxJsxFlowElement" ||
                child.type === "mdxJsxTextElement") &&
            child.name === tagName
        ) {
            found.push(child);
        } else if (child.type === "paragraph" && child.children) {
            found.push(...findJsxDescendants(child.children, tagName));
        }
    }
    return found;
}

function docCardToListItem(
    node: MdastNode,
    ctx: MdxDowngradeContext,
): MdastNode {
    const title = ctx.getAttr(node, "title") ?? "Link";
    const description = ctx.getAttr(node, "description");
    const rawHref = ctx.getAttr(node, "href");
    const href = rawHref ? ctx.rewriteHref(rawHref) : undefined;

    const inline: MdastNode[] = href
        ? [
              {
                  type: "link",
                  url: href,
                  children: [{ type: "text", value: title }],
              },
          ]
        : [
              {
                  type: "strong",
                  children: [{ type: "text", value: title }],
              },
          ];

    if (description) {
        inline.push({ type: "text", value: ` — ${description}` });
    }

    return {
        type: "listItem",
        spread: false,
        children: [{ type: "paragraph", children: inline }],
    };
}

/**
 * Default progressive-downgrade handlers for all built-in pureform-mdx docs
 * components. Override any entry or add new ones via `options.handlers`.
 */
export const defaultDowngradeHandlers: MdxDowngradeRegistry = {
    Callout: (node, ctx) => {
        const tone =
            (ctx.getAttr(node, "tone") as CalloutTone | undefined) ?? "note";
        const alert = TONE_TO_ALERT[tone] ?? "NOTE";
        const title = ctx.getAttr(node, "title");
        const header = title ? `[!${alert}] ${title}` : `[!${alert}]`;
        return [
            {
                type: "blockquote",
                children: [
                    {
                        type: "paragraph",
                        children: [{ type: "text", value: header }],
                    },
                    ...ctx.ensureFlow(ctx.transformChildren(node.children)),
                ],
            },
        ];
    },

    CodeBlock: (node, ctx) => {
        const code = ctx.getAttr(node, "code") ?? "";
        const lang = ctx.getAttr(node, "language") ?? null;
        const title = ctx.getAttr(node, "title");
        return [
            {
                type: "code",
                lang,
                meta: title ? `title="${title}"` : null,
                value: code,
            },
        ];
    },

    MdxTabs: (node, ctx) => {
        const out: MdastNode[] = [];
        for (const tab of ctx.findChildren(node, "MdxTab")) {
            const label = ctx.getAttr(tab, "value") ?? "Tab";
            out.push({
                type: "paragraph",
                children: [
                    {
                        type: "strong",
                        children: [{ type: "text", value: label }],
                    },
                ],
            });
            out.push(...ctx.ensureFlow(ctx.transformChildren(tab.children)));
        }
        return out;
    },

    MdxAccordion: (node, ctx) => {
        const out: MdastNode[] = [];
        for (const item of ctx.findChildren(node, "MdxAccordionItem")) {
            const title = ctx.getAttr(item, "title") ?? "Details";
            const description = ctx.getAttr(item, "description");
            out.push({
                type: "heading",
                depth: 3,
                children: [{ type: "text", value: title }],
            });
            if (description) {
                out.push({
                    type: "paragraph",
                    children: [
                        {
                            type: "emphasis",
                            children: [{ type: "text", value: description }],
                        },
                    ],
                });
            }
            out.push(...ctx.ensureFlow(ctx.transformChildren(item.children)));
        }
        return out;
    },

    Steps: (node, ctx) => [
        {
            type: "list",
            ordered: true,
            spread: false,
            children: ctx.findChildren(node, "Step").map((step) => {
                const title = ctx.getAttr(step, "title");
                const body = ctx.ensureFlow(
                    ctx.transformChildren(step.children),
                );
                return {
                    type: "listItem",
                    spread: false,
                    children: title
                        ? [
                              {
                                  type: "paragraph",
                                  children: [
                                      {
                                          type: "strong",
                                          children: [
                                              { type: "text", value: title },
                                          ],
                                      },
                                  ],
                              },
                              ...body,
                          ]
                        : body,
                };
            }),
        },
    ],

    MdxStepper: (node, ctx) => {
        const labels = ctx.getItemsAttr(node);
        const steps = ctx.findChildren(node, "MdxStepperStep");
        return [
            {
                type: "list",
                ordered: true,
                spread: false,
                children: steps.map((step, i) => {
                    const idx = ctx.getNumberAttr(step, "index") ?? i;
                    const label = labels[idx];
                    const body = ctx.ensureFlow(
                        ctx.transformChildren(step.children),
                    );
                    return {
                        type: "listItem",
                        spread: false,
                        children: label
                            ? [
                                  {
                                      type: "paragraph",
                                      children: [
                                          {
                                              type: "strong",
                                              children: [
                                                  {
                                                      type: "text",
                                                      value: label,
                                                  },
                                              ],
                                          },
                                      ],
                                  },
                                  ...body,
                              ]
                            : body,
                    };
                }),
            },
        ];
    },

    CardGroup: (node, ctx) => [
        {
            type: "list",
            ordered: false,
            spread: false,
            children: ctx
                .findChildren(node, "DocCard")
                .map((card) => docCardToListItem(card, ctx)),
        },
    ],

    DocCard: (node, ctx) => [
        {
            type: "list",
            ordered: false,
            spread: false,
            children: [docCardToListItem(node, ctx)],
        },
    ],

    Chip: (node, ctx) => {
        const label = ctx.getAttr(node, "label") ?? ctx.text(node.children);
        return label ? [{ type: "inlineCode", value: label }] : [];
    },

    Badge: (node, ctx) => {
        const text = ctx.text(node.children);
        return text ? [{ type: "inlineCode", value: text }] : [];
    },

    kbd: (node, ctx) => {
        const text = ctx.text(node.children);
        return text ? [{ type: "inlineCode", value: text }] : [];
    },

    mark: (node, ctx) => [
        { type: "strong", children: ctx.transformChildren(node.children) },
    ],

    details: (node, ctx) => {
        const summaries = ctx.findChildren(node, "summary");
        const title = summaries[0]
            ? ctx.text(summaries[0].children)
            : "Details";
        const body = (node.children ?? []).filter(
            (child) =>
                !(
                    (child.type === "mdxJsxFlowElement" ||
                        child.type === "mdxJsxTextElement") &&
                    child.name === "summary"
                ),
        );
        return [
            {
                type: "heading",
                depth: 3,
                children: [{ type: "text", value: title }],
            },
            ...ctx.ensureFlow(ctx.transformChildren(body)),
        ];
    },
};

const defaultFallback: MdxDowngradeHandler = (node, ctx) => {
    const unwrapped = ctx.transformChildren(node.children);
    return node.type === "mdxJsxFlowElement"
        ? ctx.ensureFlow(unwrapped)
        : unwrapped;
};

/**
 * Remark (MDAST) plugin that progressively downgrades MDX JSX components and
 * ESM blocks into clean, standard GFM Markdown via an extensible handler registry.
 */
export function remarkDowngradeMdx(
    options: MdxDowngradeOptions = {},
): (tree: MdastNode) => void {
    const rewriteLinksToMd = options.rewriteLinksToMd ?? true;
    const keepFrontmatter = options.keepFrontmatter ?? false;
    const handlers: MdxDowngradeRegistry = options.handlers
        ? { ...defaultDowngradeHandlers, ...options.handlers }
        : defaultDowngradeHandlers;
    const fallback = options.fallback ?? defaultFallback;

    const rewriteHref: (href: string) => string =
        typeof rewriteLinksToMd === "function"
            ? (href) => rewriteLinksToMd(href, toMdHref)
            : rewriteLinksToMd
              ? toMdHref
              : (href) => href;

    const ctx: MdxDowngradeContext = {
        transformChildren: (children) => {
            if (!children) return [];
            const result: MdastNode[] = [];
            for (const child of children) {
                result.push(...transformNode(child));
            }
            return result;
        },
        ensureFlow: ensureFlowNodes,
        getAttr: getStringAttr,
        getNumberAttr,
        getItemsAttr,
        findChildren: (node, tagName) =>
            findJsxDescendants(node.children, tagName),
        text: extractInlineText,
        rewriteHref,
    };

    function transformNode(node: MdastNode): MdastNode[] {
        if (node.type === "mdxjsEsm") return [];
        if (node.type === "yaml" && !keepFrontmatter) return [];

        if (node.type === "link" && node.url) {
            return [
                {
                    ...node,
                    url: ctx.rewriteHref(node.url),
                    children: ctx.transformChildren(node.children),
                },
            ];
        }

        if (
            node.type === "mdxJsxFlowElement" ||
            node.type === "mdxJsxTextElement"
        ) {
            const tag = node.name ?? "";
            const handler = Object.hasOwn(handlers, tag)
                ? handlers[tag]
                : undefined;
            return (handler ?? fallback)(node, ctx);
        }

        if (node.children) {
            return [
                { ...node, children: ctx.transformChildren(node.children) },
            ];
        }

        return [node];
    }

    return (tree: MdastNode) => {
        if (tree.children) {
            tree.children = ctx.transformChildren(tree.children);
        }
    };
}
