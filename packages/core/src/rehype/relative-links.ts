import type { Element, Root } from "hast";
import { visit } from "unist-util-visit";

import { isExternalHref } from "../links";

export interface RehypeRelativeLinksOptions {
    /** Optional base path prepended when rewriting relative links. */
    readonly basePath?: string | undefined;
}

const MDX_EXT_RE = /^(.*?)(?:\/index)?\.mdx?(?=($|[?#]))/i;

/**
 * Rewrites relative Markdown/MDX links (e.g. `./getting-started.mdx#install` ->
 * `./getting-started#install`, `./guide/index.mdx` -> `./guide`) while leaving
 * external URLs and non-MDX links untouched.
 */
export function normalizeRelativeMdxHref(
    href: string,
    options: RehypeRelativeLinksOptions = {},
): string {
    if (!href || href.startsWith("#") || isExternalHref(href)) {
        return href;
    }
    const match = MDX_EXT_RE.exec(href);
    if (!match) return href;

    const rest = href.slice(match[0].length);
    const stripped = match[1] || ".";
    if (options.basePath) {
        const base = options.basePath.replace(/\/+$/, "");
        const rel = stripped.replace(/^\.\//, "").replace(/^\/+/, "");
        return `${base}/${rel}${rest}`;
    }
    return `${stripped}${rest}`;
}

/**
 * Rehype plugin that strips `.md` / `.mdx` extensions from relative `<a href>`
 * links so Markdown files work both on GitHub and in rendered docs sites.
 */
export function rehypeRelativeLinks(
    options: RehypeRelativeLinksOptions = {},
): (tree: Root) => void {
    return (tree: Root) => {
        visit(tree, "element", (node: Element) => {
            if (node.tagName !== "a") return;
            const href = node.properties?.href;
            if (typeof href !== "string") return;
            const next = normalizeRelativeMdxHref(href, options);
            if (next !== href && node.properties) {
                node.properties.href = next;
            }
        });
    };
}
