import type { Element, ElementContent, Root, RootContent } from "hast";

import { createHeadingSlugger } from "../links";

interface JsxNode {
    type: "mdxJsxFlowElement" | "mdxJsxTextElement";
    name?: string | null;
    attributes?: Array<{
        type: string;
        name?: string;
        value?: string | null | { type: string; value?: string };
    }>;
    children: RootContent[];
}

function isWhitespaceText(node: RootContent): boolean {
    return node.type === "text" && node.value.trim() === "";
}

function isDetailsNode(
    node: RootContent,
): node is Element | (JsxNode & RootContent) {
    if (node.type === "element" && node.tagName === "details") return true;
    const jsx = node as unknown as JsxNode;
    return (
        (jsx.type === "mdxJsxFlowElement" ||
            jsx.type === "mdxJsxTextElement") &&
        jsx.name === "details"
    );
}

function isSummaryNode(node: RootContent): boolean {
    if (node.type === "element" && node.tagName === "summary") return true;
    const jsx = node as unknown as JsxNode;
    return (
        (jsx.type === "mdxJsxFlowElement" ||
            jsx.type === "mdxJsxTextElement") &&
        jsx.name === "summary"
    );
}

function hasOpenAttr(node: Element | JsxNode): boolean {
    if (node.type === "element") {
        return (
            node.properties?.open !== undefined &&
            node.properties.open !== false
        );
    }
    return Boolean(
        node.attributes?.some(
            (a) =>
                a.type === "mdxJsxAttribute" &&
                a.name === "open" &&
                a.value !== "false",
        ),
    );
}

function extractText(nodes: readonly RootContent[] | undefined): string {
    if (!nodes) return "";
    let out = "";
    for (const node of nodes) {
        if (node.type === "text") {
            out += node.value;
        } else if ("children" in node && Array.isArray(node.children)) {
            out += extractText(node.children as RootContent[]);
        }
    }
    return out.trim();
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

function extractDetailsParts(
    details: Element | JsxNode,
    slugger: { slug: (t: string) => string },
) {
    const rawChildren = (details.children ?? []) as RootContent[];
    let title = "Details";
    const body: RootContent[] = [];

    for (const child of rawChildren) {
        if (isSummaryNode(child)) {
            const text = extractText(
                ("children" in child ? child.children : []) as RootContent[],
            );
            if (text) title = text;
            continue;
        }
        // In MDX, `<summary>` inside `<details>` can sometimes be wrapped in a `<p>`
        if (
            child.type === "element" &&
            child.tagName === "p" &&
            child.children.some((c) => isSummaryNode(c as RootContent))
        ) {
            const rest: ElementContent[] = [];
            for (const c of child.children) {
                if (isSummaryNode(c as RootContent)) {
                    const text = extractText(
                        ("children" in c ? c.children : []) as RootContent[],
                    );
                    if (text) title = text;
                } else {
                    rest.push(c);
                }
            }
            if (rest.some((c) => !isWhitespaceText(c as RootContent))) {
                body.push({ ...child, children: rest });
            }
            continue;
        }
        body.push(child);
    }

    const value = slugger.slug(title);
    const open = hasOpenAttr(details);
    return { value, title, open, body };
}

function transformChildren(
    children: RootContent[],
    slugger: { slug: (t: string) => string },
): RootContent[] {
    const out: RootContent[] = [];
    let i = 0;

    while (i < children.length) {
        const node = children[i]!;
        if (!isDetailsNode(node)) {
            if ("children" in node && Array.isArray(node.children)) {
                (node as { children: RootContent[] }).children =
                    transformChildren(node.children as RootContent[], slugger);
            }
            out.push(node);
            i += 1;
            continue;
        }

        // Collect consecutive `<details>` elements (ignoring whitespace text between them)
        const group: Array<Element | JsxNode> = [node];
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
            const candidate = children[lookahead]!;
            if (!isDetailsNode(candidate)) break;
            group.push(candidate);
            j = lookahead + 1;
        }

        const items = group.map((el) => extractDetailsParts(el, slugger));
        const defaultValue = items
            .filter((item) => item.open)
            .map((item) => item.value);

        const attributes: unknown[] = [
            { type: "mdxJsxAttribute", name: "collapsible", value: null },
        ];
        if (defaultValue.length > 0) {
            attributes.push(stringArrayAttr("defaultValue", defaultValue));
        }
        if (items.length > 1) {
            attributes.push({
                type: "mdxJsxAttribute",
                name: "multiple",
                value: null,
            });
        }

        const accordion = {
            type: "mdxJsxFlowElement",
            name: "MdxAccordion",
            attributes,
            children: items.map((item) => ({
                type: "mdxJsxFlowElement",
                name: "MdxAccordionItem",
                attributes: [
                    {
                        type: "mdxJsxAttribute",
                        name: "value",
                        value: item.value,
                    },
                    {
                        type: "mdxJsxAttribute",
                        name: "title",
                        value: item.title,
                    },
                ],
                children: item.body,
            })),
        };

        out.push(accordion as unknown as RootContent);
        i = j;
    }

    return out;
}

/**
 * Rehype plugin that upgrades standard GFM/HTML `<details><summary>...</summary>...</details>`
 * elements (and consecutive runs of them) into pureform `<MdxAccordion>` / `<MdxAccordionItem>`.
 */
export function rehypeDetailsAccordion(): (tree: Root) => void {
    return (tree: Root) => {
        const slugger = createHeadingSlugger();
        tree.children = transformChildren(tree.children, slugger);
    };
}
