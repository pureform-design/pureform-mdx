import type { Element, Root } from "hast";
import { visit } from "unist-util-visit";

/**
 * Rehype plugin for Solid JSX: normalizes React-style `className` properties
 * produced by remark/rehype (such as `language-ts` on `<code>` or
 * `contains-task-list` on `<ul>`) into Solid's `class` attribute.
 */
export function rehypeSolidClassName(): (tree: Root) => void {
    return (tree: Root) => {
        visit(tree, "element", (node: Element) => {
            const props = node.properties;
            if (!props || !Object.hasOwn(props, "className")) return;
            const raw = props.className;
            delete props.className;
            const normalized = Array.isArray(raw)
                ? raw.filter(Boolean).join(" ")
                : typeof raw === "string"
                  ? raw
                  : "";
            if (!normalized) return;
            const existing =
                typeof props.class === "string"
                    ? props.class
                    : Array.isArray(props.class)
                      ? props.class.filter(Boolean).join(" ")
                      : "";
            props.class = existing ? `${existing} ${normalized}` : normalized;
        });
    };
}
