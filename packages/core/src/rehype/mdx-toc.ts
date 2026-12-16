import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

import { createHeadingSlugger } from "../links";
import type { TocEntry } from "../types";

const HEADING_DEPTH: Record<string, number> = {
    h1: 1,
    h2: 2,
    h3: 3,
    h4: 4,
    h5: 5,
    h6: 6,
};

export interface RehypeMdxTocOptions {
    /** Exported variable name in the compiled MDX module. Defaults to `"toc"`. */
    readonly name?: string | undefined;
    /** Minimum heading depth to include (1–6). Defaults to `2`. */
    readonly minDepth?: number | undefined;
    /** Maximum heading depth to include (1–6). Defaults to `4`. */
    readonly maxDepth?: number | undefined;
}

function extractText(nodes: readonly ElementContent[]): string {
    let out = "";
    for (const node of nodes) {
        if (node.type === "text") {
            out += node.value;
        } else if (node.type === "element") {
            out += extractText(node.children);
        }
    }
    return out;
}

function createExportAst(name: string, entries: readonly TocEntry[]) {
    return {
        type: "mdxjsEsm",
        value: `export const ${name} = ${JSON.stringify(entries)};`,
        data: {
            estree: {
                type: "Program",
                sourceType: "module",
                body: [
                    {
                        type: "ExportNamedDeclaration",
                        declaration: {
                            type: "VariableDeclaration",
                            kind: "const",
                            declarations: [
                                {
                                    type: "VariableDeclarator",
                                    id: { type: "Identifier", name },
                                    init: {
                                        type: "ArrayExpression",
                                        elements: entries.map((entry) => ({
                                            type: "ObjectExpression",
                                            properties: [
                                                {
                                                    type: "Property",
                                                    method: false,
                                                    shorthand: false,
                                                    computed: false,
                                                    key: {
                                                        type: "Identifier",
                                                        name: "id",
                                                    },
                                                    value: {
                                                        type: "Literal",
                                                        value: entry.id,
                                                    },
                                                    kind: "init",
                                                },
                                                {
                                                    type: "Property",
                                                    method: false,
                                                    shorthand: false,
                                                    computed: false,
                                                    key: {
                                                        type: "Identifier",
                                                        name: "title",
                                                    },
                                                    value: {
                                                        type: "Literal",
                                                        value: entry.title,
                                                    },
                                                    kind: "init",
                                                },
                                                {
                                                    type: "Property",
                                                    method: false,
                                                    shorthand: false,
                                                    computed: false,
                                                    key: {
                                                        type: "Identifier",
                                                        name: "depth",
                                                    },
                                                    value: {
                                                        type: "Literal",
                                                        value: entry.depth,
                                                    },
                                                    kind: "init",
                                                },
                                            ],
                                        })),
                                    },
                                },
                            ],
                        },
                        specifiers: [],
                        source: null,
                    },
                ],
            },
        },
    };
}

/**
 * Rehype plugin that collects document headings into a `TocEntry[]` array and
 * exports it from the compiled MDX module (e.g. `export const toc = [...]`).
 *
 * Run after `rehypeHeadingSlugs` so heading IDs match; if a heading does not
 * have an `id` yet, it generates one using `createHeadingSlugger()`.
 */
export function rehypeMdxToc(
    options: RehypeMdxTocOptions = {},
): (tree: Root) => void {
    const name = options.name ?? "toc";
    const minDepth = options.minDepth ?? 2;
    const maxDepth = options.maxDepth ?? 4;

    return (tree: Root) => {
        const slugger = createHeadingSlugger();
        const entries: TocEntry[] = [];

        visit(tree, "element", (node: Element) => {
            const depth = HEADING_DEPTH[node.tagName];
            if (depth === undefined) return;
            const title = extractText(node.children).trim();
            if (!title) return;

            node.properties ??= {};
            const id =
                typeof node.properties.id === "string" && node.properties.id
                    ? node.properties.id
                    : slugger.slug(title);
            node.properties.id = id;

            if (depth >= minDepth && depth <= maxDepth) {
                entries.push({ id, title, depth });
            }
        });

        tree.children.unshift(createExportAst(name, entries) as never);
    };
}
