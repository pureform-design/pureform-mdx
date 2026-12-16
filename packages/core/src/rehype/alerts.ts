import type { Element, Root, Text } from "hast";
import { visit } from "unist-util-visit";

import { GITHUB_ALERT_TONES, type GitHubAlertType } from "../types";

const ALERT_MARKER_RE =
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^\n]*))?(?:\r?\n)?/i;

const DEFAULT_ALERT_TITLES: Record<GitHubAlertType, string> = {
    NOTE: "Note",
    TIP: "Tip",
    IMPORTANT: "Important",
    WARNING: "Warning",
    CAUTION: "Caution",
};

/**
 * Rehype plugin that detects GitHub-flavored Markdown alerts inside blockquotes:
 *
 * ```markdown
 * > [!TIP]
 * > Pureform theme tokens update automatically.
 * ```
 *
 * Strips the `[!TYPE]` marker and attaches `data-callout` (mapped to `CalloutTone`)
 * and `data-callout-title` to the `<blockquote>`, which `@pureform-mdx/solid` and
 * `@pureform-mdx/react` render as a pureform `Callout`.
 */
export function rehypeAlerts(): (tree: Root) => void {
    return (tree: Root) => {
        visit(tree, "element", (node: Element) => {
            if (node.tagName !== "blockquote") return;
            const firstParagraph = node.children.find(
                (child): child is Element =>
                    child.type === "element" && child.tagName === "p",
            );
            if (!firstParagraph || firstParagraph.children.length === 0) return;

            const firstChild = firstParagraph.children[0];
            if (!firstChild || firstChild.type !== "text") return;

            const match = ALERT_MARKER_RE.exec(firstChild.value);
            if (!match) return;

            const keyword = (
                match[1] ?? "NOTE"
            ).toUpperCase() as GitHubAlertType;
            const customTitle = match[2]?.trim();
            const tone = GITHUB_ALERT_TONES[keyword];
            const title = customTitle || DEFAULT_ALERT_TITLES[keyword];

            const remainder = firstChild.value.slice(match[0].length);
            if (remainder.length > 0) {
                (firstChild as Text).value = remainder;
            } else {
                firstParagraph.children.shift();
                // Also remove a leading <br> if remark turned the line break into one
                const next = firstParagraph.children[0];
                if (next && next.type === "element" && next.tagName === "br") {
                    firstParagraph.children.shift();
                }
            }

            if (firstParagraph.children.length === 0) {
                const idx = node.children.indexOf(firstParagraph);
                if (idx !== -1) node.children.splice(idx, 1);
            }

            node.properties ??= {};
            node.properties["data-callout"] = tone;
            node.properties["data-callout-title"] = title;
        });
    };
}
