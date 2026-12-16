import type { Element, Root, RootContent } from "hast";

function isWhitespaceText(node: RootContent): boolean {
    return node.type === "text" && node.value.trim() === "";
}

function extractTabbedPre(
    node: RootContent,
): { tab: string; pre: Element } | undefined {
    // `@shikijs/rehype` wraps each highlighted `<pre>` in a nested `{ type: "root", children: [pre] }`
    let target: RootContent = node;
    if (
        (target as { type: string }).type === "root" &&
        "children" in target &&
        Array.isArray(target.children) &&
        target.children.length === 1
    ) {
        target = target.children[0] as RootContent;
    }
    if (target.type !== "element" || target.tagName !== "pre") return undefined;
    const tab = target.properties?.["data-tab"];
    return typeof tab === "string" && tab.trim()
        ? { tab: tab.trim(), pre: target }
        : undefined;
}

function stringArrayAttr(name: string, values: readonly string[]) {
    return {
        type: "mdxJsxAttribute",
        name,
        value: {
            type: "mdxJsxAttributeValueExpression",
            value: JSON.stringify(values),
            data: {
                estree: {
                    type: "Program",
                    sourceType: "module",
                    body: [
                        {
                            type: "ExpressionStatement",
                            expression: {
                                type: "ArrayExpression",
                                elements: values.map((v) => ({
                                    type: "Literal",
                                    value: v,
                                })),
                            },
                        },
                    ],
                },
            },
        },
    };
}

function groupChildren(children: RootContent[]): RootContent[] {
    const out: RootContent[] = [];
    let i = 0;

    while (i < children.length) {
        const node = children[i]!;
        const first = extractTabbedPre(node);
        if (!first) {
            if ("children" in node && Array.isArray(node.children)) {
                (node as { children: RootContent[] }).children = groupChildren(
                    node.children as RootContent[],
                );
            }
            out.push(node);
            i += 1;
            continue;
        }

        // Collect consecutive `<pre data-tab="...">` elements (including Shiki's nested root wrappers)
        const group: Array<{ tab: string; pre: Element }> = [first];
        let j = i + 1;
        while (j < children.length) {
            let lookahead = j;
            while (
                lookahead < children.length &&
                isWhitespaceText(children[lookahead]!)
            ) {
                lookahead += 1;
            }
            if (lookahead >= children.length) break;
            const next = extractTabbedPre(children[lookahead]!);
            if (!next) break;
            group.push(next);
            j = lookahead + 1;
        }

        const items = group.map((entry) => entry.tab);
        const tabsElement = {
            type: "mdxJsxFlowElement",
            name: "MdxTabs",
            attributes: [stringArrayAttr("items", items)],
            children: group.map(({ tab, pre }) => ({
                type: "mdxJsxFlowElement",
                name: "MdxTab",
                attributes: [
                    {
                        type: "mdxJsxAttribute",
                        name: "value",
                        value: tab,
                    },
                ],
                children: [pre],
            })),
        };

        out.push(tabsElement as unknown as RootContent);
        i = j;
    }

    return out;
}

/**
 * Rehype plugin that groups consecutive fenced code blocks carrying `tab="..."`
 * metadata (`data-tab` set by `rehypeCodeMeta` or Shiki's meta transformer)
 * into `<MdxTabs>` / `<MdxTab>` components.
 */
export function rehypeCodeTabs(): (tree: Root) => void {
    return (tree: Root) => {
        tree.children = groupChildren(tree.children);
    };
}
