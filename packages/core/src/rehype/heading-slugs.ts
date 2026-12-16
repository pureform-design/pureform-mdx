import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

import { createHeadingSlugger } from "../links";

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

export interface RehypeHeadingSlugsOptions {
    /** Optional prefix prepended to every generated heading ID. */
    readonly prefix?: string | undefined;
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

/**
 * Rehype plugin that assigns unique, URL-safe `id` attributes to `h1`–`h6` headings
 * that don't already define one.
 */
export function rehypeHeadingSlugs(
    options: RehypeHeadingSlugsOptions = {},
): (tree: Root) => void {
    const prefix = options.prefix ?? "";
    return (tree: Root) => {
        const slugger = createHeadingSlugger();
        visit(tree, "element", (node: Element) => {
            if (!HEADING_TAGS.has(node.tagName)) return;
            node.properties ??= {};
            if (typeof node.properties.id === "string" && node.properties.id) {
                return;
            }
            const text = extractText(node.children);
            node.properties.id = `${prefix}${slugger.slug(text)}`;
        });
    };
}
