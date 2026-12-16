import type { Element, Root } from "hast";
import { describe, expect, it } from "vitest";

import {
    normalizeRelativeMdxHref,
    rehypeAlerts,
    rehypeCodeMeta,
    rehypeHeadingSlugs,
    rehypeMdxToc,
    rehypeRelativeLinks,
    rehypeSolidClassName,
} from "./index";

describe("rehypeHeadingSlugs", () => {
    it("assigns unique slugs to headings while preserving explicit IDs", () => {
        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "h1",
                    properties: {},
                    children: [{ type: "text", value: "Introduction" }],
                },
                {
                    type: "element",
                    tagName: "h2",
                    properties: {},
                    children: [{ type: "text", value: "Introduction" }],
                },
                {
                    type: "element",
                    tagName: "h2",
                    properties: { id: "custom-id" },
                    children: [{ type: "text", value: "Ignored" }],
                },
            ],
        };

        rehypeHeadingSlugs()(tree);

        const [h1, h2a, h2b] = tree.children as [Element, Element, Element];
        expect(h1.properties?.id).toBe("introduction");
        expect(h2a.properties?.id).toBe("introduction-1");
        expect(h2b.properties?.id).toBe("custom-id");
    });
});

describe("rehypeMdxToc", () => {
    it("exports toc entries matching heading IDs within minDepth..maxDepth", () => {
        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "h1",
                    properties: { id: "page-title" },
                    children: [{ type: "text", value: "Page Title" }],
                },
                {
                    type: "element",
                    tagName: "h2",
                    properties: { id: "install" },
                    children: [{ type: "text", value: "Install" }],
                },
                {
                    type: "element",
                    tagName: "h3",
                    properties: {},
                    children: [{ type: "text", value: "With Bun" }],
                },
            ],
        };

        rehypeMdxToc()(tree);

        const esm = tree.children[0] as unknown as {
            type: string;
            value: string;
        };
        expect(esm.type).toBe("mdxjsEsm");
        expect(esm.value).toBe(
            'export const toc = [{"id":"install","title":"Install","depth":2},{"id":"with-bun","title":"With Bun","depth":3}];',
        );
    });
});

describe("rehypeAlerts", () => {
    it("converts GitHub alert blockquotes to data-callout attributes", () => {
        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "blockquote",
                    properties: {},
                    children: [
                        {
                            type: "element",
                            tagName: "p",
                            properties: {},
                            children: [
                                {
                                    type: "text",
                                    value: "[!WARNING] Watch Out\nBe careful here.",
                                },
                            ],
                        },
                    ],
                },
            ],
        };

        rehypeAlerts()(tree);

        const [bq] = tree.children as [Element];
        expect(bq.properties?.["data-callout"]).toBe("warning");
        expect(bq.properties?.["data-callout-title"]).toBe("Watch Out");
        const p = bq.children[0] as Element;
        expect((p.children[0] as { value: string }).value).toBe(
            "Be careful here.",
        );
    });
});

describe("rehypeRelativeLinks", () => {
    it("strips .md and .mdx extensions from relative links", () => {
        expect(normalizeRelativeMdxHref("./setup.mdx#install")).toBe(
            "./setup#install",
        );
        expect(normalizeRelativeMdxHref("./guide/index.mdx")).toBe("./guide");
        expect(normalizeRelativeMdxHref("https://example.com/a.mdx")).toBe(
            "https://example.com/a.mdx",
        );

        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "a",
                    properties: { href: "./components.mdx#tabs" },
                    children: [{ type: "text", value: "Tabs" }],
                },
            ],
        };

        rehypeRelativeLinks()(tree);
        const [a] = tree.children as [Element];
        expect(a.properties?.href).toBe("./components#tabs");
    });
});

describe("rehypeCodeMeta", () => {
    it("lifts language, title, highlight lines, and raw code onto <pre>", () => {
        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "pre",
                    properties: {},
                    children: [
                        {
                            type: "element",
                            tagName: "code",
                            properties: {
                                className: ["language-ts"],
                            },
                            data: {
                                meta: 'title="example.ts" {1,3} showLineNumbers',
                            } as Record<string, unknown>,
                            children: [
                                { type: "text", value: "const x = 1;\n" },
                            ],
                        },
                    ],
                },
            ],
        };

        rehypeCodeMeta()(tree);

        const [pre] = tree.children as [Element];
        expect(pre.properties?.["data-language"]).toBe("ts");
        expect(pre.properties?.["data-title"]).toBe("example.ts");
        expect(pre.properties?.["data-highlight-lines"]).toBe("1,3");
        expect(pre.properties?.["data-line-numbers"]).toBe("");
        expect(pre.properties?.["data-code"]).toBe("const x = 1;");
    });
});

describe("rehypeSolidClassName", () => {
    it("converts className to class and merges with existing class", () => {
        const tree: Root = {
            type: "root",
            children: [
                {
                    type: "element",
                    tagName: "code",
                    properties: {
                        class: "existing",
                        className: ["language-ts", "highlight"],
                    },
                    children: [],
                },
            ],
        };

        rehypeSolidClassName()(tree);

        const [code] = tree.children as [Element];
        expect(code.properties?.className).toBeUndefined();
        expect(code.properties?.class).toBe("existing language-ts highlight");
    });
});
