import type { Element, ElementContent, Root } from "hast";
import { visit } from "unist-util-visit";

import { extractLanguageFromClassName, parseCodeMeta } from "../code";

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
 * Rehype plugin that lifts fenced code block metadata (`language`, `title`,
 * highlight lines, `showLineNumbers`, and raw `data-code` for pureform's
 * `CopyButton`) from `<pre><code>` onto the `<pre>` element.
 */
export function rehypeCodeMeta(): (tree: Root) => void {
    return (tree: Root) => {
        visit(tree, "element", (node: Element) => {
            if (node.tagName !== "pre") return;
            const codeEl = node.children.find(
                (child): child is Element =>
                    child.type === "element" && child.tagName === "code",
            );
            if (!codeEl) return;

            const classProp =
                codeEl.properties?.className ?? codeEl.properties?.class;
            const language = extractLanguageFromClassName(
                typeof classProp === "string" || Array.isArray(classProp)
                    ? (classProp as string | string[])
                    : undefined,
            );
            const rawMeta =
                typeof (codeEl.data as { meta?: unknown } | undefined)?.meta ===
                "string"
                    ? ((codeEl.data as { meta: string }).meta ?? undefined)
                    : typeof codeEl.properties?.metastring === "string"
                      ? codeEl.properties.metastring
                      : undefined;

            const parsed = parseCodeMeta(rawMeta, language);
            const rawCode = extractText(codeEl.children).replace(/\n$/, "");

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
            if (parsed.highlightLines && parsed.highlightLines.length > 0) {
                node.properties["data-highlight-lines"] =
                    parsed.highlightLines.join(",");
            }
            if (parsed.showLineNumbers) {
                node.properties["data-line-numbers"] = "";
            }
            if (rawCode.length > 0) {
                node.properties["data-code"] = rawCode;
            }
        });
    };
}
